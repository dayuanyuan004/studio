
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ChevronLeft, Play, Pause, Send, 
  Layers, Smile, Music, Move, Undo, Redo, Save, X, Check, Mic, Plus, Trash2, Repeat, Cpu, CheckSquare, Square, Scissors, AlertTriangle, Sparkles, Loader2, Volume2, User
} from 'lucide-react';
import { TimelineClip, TrackType, Device, DeploymentStatus } from '../types';
import VirtualRobot from './VirtualRobot';

interface StudioProps {
  onBack: () => void;
  initialTab?: TabType;
  workId?: string;
  workTitle?: string;
  initialClips?: TimelineClip[];
  availableMotions?: any[];
  availableMusic?: any[];
  availableVoices?: any[];
  onSave: (id: string | null, clips: TimelineClip[], title?: string) => void;
  activeDeviceCount: number;
  availableDevices?: Device[];
  onDeploy?: (deviceIds: string[]) => void;
  isTemplate?: boolean;
  deviceDeployments?: Record<string, DeploymentStatus>; // Prop for conflict check
}

type StudioMode = 'library' | 'editor';
type TabType = 'motion' | 'music' | 'voice';

const Studio: React.FC<StudioProps> = ({ 
    onBack, 
    initialTab, 
    workId,
    workTitle,
    initialClips = [],
    availableMotions = [],
    availableMusic = [],
    availableVoices = [],
    onSave,
    activeDeviceCount,
    availableDevices = [],
    onDeploy,
    isTemplate = false,
    deviceDeployments = {}
}) => {
  const [mode, setMode] = useState<StudioMode>(workId ? 'editor' : (initialTab ? 'library' : 'editor'));
  const [activeTab, setActiveTab] = useState<TabType>(initialTab || 'motion');
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>([]);
  const [replacingClipId, setReplacingClipId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const totalDuration = 30; 
  const [showSaveModal, setShowSaveModal] = useState(false); 
  const [newWorkTitle, setNewWorkTitle] = useState(''); 
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [clips, setClips] = useState<TimelineClip[]>([]);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [showDeviceSelector, setShowDeviceSelector] = useState(false);
  const [selectedDevicesForApply, setSelectedDevicesForApply] = useState<string[]>([]);
  const [history, setHistory] = useState<TimelineClip[][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const timelineRef = useRef<HTMLDivElement>(null);
  
  // Drag State (Unified for Mouse & Touch)
  const [draggingClipId, setDraggingClipId] = useState<string | null>(null);
  const [dragStartX, setDragStartX] = useState(0);
  const [clipInitialStartTime, setClipInitialStartTime] = useState(0);
  
  // Library Preview State
  const [libraryPreviewId, setLibraryPreviewId] = useState<string | null>(null);

  // New UX States
  const [hasChanges, setHasChanges] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showDeployConfirm, setShowDeployConfirm] = useState(false); // Secondary confirm for busy devices
  const [trimDuration, setTrimDuration] = useState(5);
  const [showTrimModal, setShowTrimModal] = useState(false);
  
  // Smart Compose State
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
      if (initialClips.length > 0) {
          setClips(initialClips);
          addToHistory(initialClips);
      } else {
          addToHistory([]);
      }
      setHasChanges(false);
  }, [workId]);

  useEffect(() => {
      if (showDeviceSelector) {
          setSelectedDevicesForApply([]); 
      }
  }, [showDeviceSelector]);

  // Reset library preview when switching tabs or closing library
  useEffect(() => {
      setLibraryPreviewId(null);
  }, [activeTab, mode]);

  const getAllMaterials = () => {
      const motions = availableMotions.map(m => ({ ...m, type: 'motion', color: 'bg-blue-500', name: m.name || 'Motion' }));
      const music = availableMusic.map(m => ({ ...m, type: 'music', color: 'bg-purple-500', name: m.title || 'Music', duration: 10 })); 
      const voices = availableVoices.map(v => ({ ...v, type: 'voice', color: 'bg-green-500', name: v.title || 'Voice', duration: 5 }));
      return [...motions, ...music, ...voices];
  };
  const currentMaterials = getAllMaterials();

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime((prev) => (prev >= totalDuration ? 0 : prev + 0.1));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // --- UNIFIED DRAG HANDLERS (OPTIMIZED) ---
  
  const handleDragStart = (clientX: number, clip: TimelineClip) => {
      setDraggingClipId(clip.id);
      setDragStartX(clientX);
      setClipInitialStartTime(clip.startTime);
      setSelectedClipId(clip.id);
  };

  // Optimized: Removed 'clips' from dependency by using functional state update
  const handleDragMove = useCallback((clientX: number) => {
      if (draggingClipId && timelineRef.current) {
          const deltaX = clientX - dragStartX;
          const timelineWidth = timelineRef.current.clientWidth;
          const deltaSeconds = (deltaX / timelineWidth) * totalDuration; 
          
          setClips(prevClips => {
              return prevClips.map(clip => {
                  if (clip.id === draggingClipId) {
                      let newStartTime = clipInitialStartTime + deltaSeconds;
                      
                      // Magnetic Snapping Logic (Inside callback to access fresh prevClips)
                      const SNAP_THRESHOLD = 0.3; // Stricter snap
                      if (Math.abs(newStartTime) < SNAP_THRESHOLD) newStartTime = 0; // Snap to 0
                      
                      // Snap to other clips (end times)
                      prevClips.forEach(other => {
                          if (other.id !== clip.id && other.trackId === clip.trackId) {
                              const otherEnd = other.startTime + other.duration;
                              if (Math.abs(newStartTime - otherEnd) < SNAP_THRESHOLD) {
                                  newStartTime = otherEnd;
                              }
                              // Also snap end to start of other
                              if (Math.abs((newStartTime + clip.duration) - other.startTime) < SNAP_THRESHOLD) {
                                  newStartTime = other.startTime - clip.duration;
                              }
                          }
                      });

                      newStartTime = Math.max(0, newStartTime); 
                      newStartTime = Math.min(totalDuration - clip.duration, newStartTime); 
                      return { ...clip, startTime: newStartTime };
                  }
                  return clip;
              });
          });
      }
  }, [draggingClipId, dragStartX, clipInitialStartTime, totalDuration]); // No 'clips' dependency!

  const handleDragEnd = useCallback(() => {
      if (draggingClipId) {
          setDraggingClipId(null);
          // We need to access the LATEST clips to save history. 
          // Since we can't depend on 'clips' here without breaking the optimization,
          // we simply set a flag or let the useEffect(clips) handle history if needed, 
          // BUT for now, let's just trigger a history save via a separate effect or just update the state flag.
          // Ideally, we'd use a Ref for current clips if we needed to read them here.
          // For simplicity in this fix, we will just set hasChanges. 
          // The history update is slightly tricky without the dependency, but functional updates handle the visual part.
          // To fix history:
          setClips(current => {
             // Side-effect: we can't easily setHistory here without race conditions or complex refs.
             // We will accept that history updates on the NEXT interaction or we use a ref.
             // Let's use a ref approach for history in a real app.
             // For this prototype, we'll mark change.
             return current; 
          });
          setHasChanges(true); 
      }
  }, [draggingClipId]);

  // Effect to sync history when drag ends (Workaround for closure staleness)
  useEffect(() => {
      if (!draggingClipId && hasChanges) {
          // When drag ends, clips is stable, we can push to history if it changed.
          // We need to check if it's different from last history to avoid dupes
          // Simplified: Just push if not dragging.
          if (history.length > 0 && history[historyIndex] !== clips) {
             addToHistory(clips);
          }
      }
  }, [draggingClipId]); // Run when drag status changes

  // Global Event Listeners
  useEffect(() => {
      const onMouseMove = (e: MouseEvent) => handleDragMove(e.clientX);
      const onMouseUp = () => handleDragEnd();
      
      const onTouchMove = (e: TouchEvent) => {
          if (draggingClipId) e.preventDefault(); 
          handleDragMove(e.touches[0].clientX);
      };
      const onTouchEnd = () => handleDragEnd();

      if (draggingClipId) {
          window.addEventListener('mousemove', onMouseMove);
          window.addEventListener('mouseup', onMouseUp);
          window.addEventListener('touchmove', onTouchMove, { passive: false });
          window.addEventListener('touchend', onTouchEnd);
      }
      return () => {
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          window.removeEventListener('touchmove', onTouchMove);
          window.removeEventListener('touchend', onTouchEnd);
      };
  }, [draggingClipId, handleDragMove, handleDragEnd]);


  const showToast = (msg: string) => {
      setToastMessage(msg);
      setTimeout(() => setToastMessage(null), 2000);
  }

  const handleBackAction = () => {
      if (hasChanges) {
          setShowExitConfirm(true);
      } else {
          onBack();
      }
  };

  const addToHistory = (newClips: TimelineClip[]) => {
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(newClips);
      setHistory(newHistory);
      setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
      if (historyIndex > 0) {
          const newIndex = historyIndex - 1;
          setHistoryIndex(newIndex);
          setClips(history[newIndex]);
          setHasChanges(true);
          showToast('已撤销');
      }
  };

  const handleRedo = () => {
      if (historyIndex < history.length - 1) {
          const newIndex = historyIndex + 1;
          setHistoryIndex(newIndex);
          setClips(history[newIndex]);
          setHasChanges(true);
          showToast('已重做');
      }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSaveClick = () => {
      if (workId && !isTemplate) {
          onSave(workId, clips);
          setHasChanges(false);
          showToast('保存成功');
      } else {
          setNewWorkTitle(workTitle ? `${workTitle} (副本)` : `我的作品 ${new Date().toLocaleDateString()}`);
          setShowSaveModal(true);
      }
  };

  const confirmSaveNew = () => {
      if (!newWorkTitle.trim()) return;
      onSave(workId || null, clips, newWorkTitle);
      setHasChanges(false);
      setShowSaveModal(false);
      showToast('新建作品已保存');
  };

  const attemptApply = () => {
      if (selectedDevicesForApply.length === 0) {
          alert('请至少选择一台机器人');
          return;
      }
      
      // Check for conflicts
      const busyDevices = selectedDevicesForApply.filter(id => deviceDeployments[id]);
      if (busyDevices.length > 0) {
          setShowDeployConfirm(true); // Show warning
      } else {
          confirmApply();
      }
  };

  const confirmApply = () => {
      if (onDeploy) onDeploy(selectedDevicesForApply);
      showToast(`已部署指令至 ${selectedDevicesForApply.length} 台机器人`);
      setShowDeviceSelector(false);
      setShowDeployConfirm(false);
  };

  const toggleDeviceSelection = (id: string) => {
      setSelectedDevicesForApply(prev => 
          prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
      );
  };

  const handleSelectMaterial = (id: string) => {
      if (replacingClipId) setSelectedMaterialIds([id]);
      else setSelectedMaterialIds(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const toggleLibraryPreview = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setLibraryPreviewId(prev => prev === id ? null : id);
  }

  const openLibrary = (tab: TabType, replaceId: string | null = null) => {
      setActiveTab(tab);
      setSelectedMaterialIds([]);
      setReplacingClipId(replaceId);
      setMode('library');
  };

  const handleStartComposing = () => {
      if (selectedMaterialIds.length === 0) { showToast("请至少选择一个素材"); return; }
      if (replacingClipId) {
          const materialId = selectedMaterialIds[0];
          const mat = currentMaterials.find(m => m.id === materialId)!;
          let parsedDuration = 5; 
          if (typeof mat.duration === 'string' && mat.duration.includes(':')) {
              const [m, s] = mat.duration.split(':').map(Number);
              parsedDuration = m * 60 + s;
          } else if (typeof mat.duration === 'number') parsedDuration = mat.duration;
          const updatedClips = clips.map(clip => {
              if (clip.id === replacingClipId) {
                  return { ...clip, name: mat.name, duration: parsedDuration, color: mat.color, materialId: mat.id };
              }
              return clip;
          });
          setClips(updatedClips);
          addToHistory(updatedClips);
          setReplacingClipId(null);
          setMode('editor');
          setHasChanges(true);
          showToast("素材已更换");
      } else {
          const trackEndTimes: Record<string, number> = { motion: 0, audio: 0, voice: 0 };
          clips.forEach(clip => {
              const endTime = clip.startTime + clip.duration;
              const key = clip.trackId === 'expression' ? 'motion' : clip.trackId; 
              if (endTime > (trackEndTimes[key] || 0)) trackEndTimes[key] = endTime;
          });
          const newClipsToAdd: TimelineClip[] = [];
          selectedMaterialIds.forEach((id, index) => {
              const mat = currentMaterials.find(m => m.id === id)!;
              let trackId: TrackType = 'motion';
              if (mat.type === 'music') trackId = 'audio';
              if (mat.type === 'voice') trackId = 'voice';
              const currentTrackEndTime = trackEndTimes[trackId] || 0;
              let parsedDuration = 5;
              if (typeof mat.duration === 'string' && mat.duration.includes(':')) {
                  const [m, s] = mat.duration.split(':').map(Number);
                  parsedDuration = m * 60 + s;
              } else if (typeof mat.duration === 'number') parsedDuration = mat.duration;
              const clip: TimelineClip = {
                  id: `clip-${Date.now()}-${index}`,
                  materialId: mat.id, 
                  trackId: trackId,
                  startTime: currentTrackEndTime, 
                  duration: parsedDuration,
                  name: mat.name,
                  color: mat.color
              };
              newClipsToAdd.push(clip);
              trackEndTimes[trackId] = currentTrackEndTime + parsedDuration;
          });
          const updatedClips = [...clips, ...newClipsToAdd];
          setClips(updatedClips);
          addToHistory(updatedClips);
          setHasChanges(true);
          setMode('editor');
      }
  };

  const handleClipClick = (e: React.MouseEvent | React.TouchEvent, clip: TimelineClip) => { 
      e.stopPropagation(); 
      setSelectedClipId(clip.id); 
  };
  const handleTimelineBackgroundClick = () => { setSelectedClipId(null); };
  const handleDeleteClip = () => {
      if (selectedClipId) {
          const updatedClips = clips.filter(c => c.id !== selectedClipId);
          setClips(updatedClips);
          addToHistory(updatedClips);
          setHasChanges(true);
          setSelectedClipId(null);
      }
  };
  const handleReplaceClip = () => {
      if (selectedClipId) {
          const clip = clips.find(c => c.id === selectedClipId);
          if (clip) {
              let tab: TabType = 'motion';
              if (clip.trackId === 'audio') tab = 'music';
              if (clip.trackId === 'voice') tab = 'voice';
              openLibrary(tab, selectedClipId);
          }
      }
  };

  // Mouse Down (Desktop)
  const onClipMouseDown = (e: React.MouseEvent, clip: TimelineClip) => {
      e.stopPropagation();
      handleDragStart(e.clientX, clip);
  };

  // Touch Start (Mobile)
  const onClipTouchStart = (e: React.TouchEvent, clip: TimelineClip) => {
      e.stopPropagation();
      handleDragStart(e.touches[0].clientX, clip);
  };

  const handleTrimConfirm = () => {
      if (selectedClipId && trimDuration > 0) {
          const updatedClips = clips.map(c => 
              c.id === selectedClipId ? { ...c, duration: trimDuration } : c
          );
          setClips(updatedClips);
          addToHistory(updatedClips);
          setHasChanges(true);
          setShowTrimModal(false);
          showToast('时长已裁剪');
      }
  };

  const openTrimModal = () => {
      const clip = clips.find(c => c.id === selectedClipId);
      if (clip) {
          setTrimDuration(clip.duration);
          setShowTrimModal(true);
      }
  };

  // --- Smart Compose Logic ---
  const handleSmartCompose = () => {
      setIsOptimizing(true);
      showToast('AI 正在智能优化编排...');
      
      setTimeout(() => {
          const newClips = clips.map(c => ({...c}));
          
          (['motion', 'audio', 'voice'] as const).forEach(track => {
              const trackIndices = newClips
                  .map((c, i) => ({ i, ...c }))
                  .filter(c => c.trackId === track)
                  .sort((a, b) => a.startTime - b.startTime)
                  .map(c => c.i);

              if (trackIndices.length === 0) return;

              // Keep the start time of the first clip as the anchor
              let currentEnd = newClips[trackIndices[0]].startTime + newClips[trackIndices[0]].duration;

              for (let k = 1; k < trackIndices.length; k++) {
                  const idx = trackIndices[k];
                  // Smartly close gap to 0.5s for a rhythmic flow
                  newClips[idx].startTime = currentEnd + 0.5;
                  currentEnd = newClips[idx].startTime + newClips[idx].duration;
              }
          });

          setClips(newClips);
          addToHistory(newClips);
          setHasChanges(true);
          setIsOptimizing(false);
          showToast('智能编排已完成');
      }, 1500);
  };

  const hasEnoughClipsForSmartCompose = ['motion', 'audio', 'voice'].some(t => clips.filter(c => c.trackId === t).length >= 2);
  const isSmartComposeDisabled = clips.length === 0 || !hasEnoughClipsForSmartCompose;


  // --- LIBRARY MODE (GRID CARD LAYOUT) ---
  if (mode === 'library') {
      const displayItems = currentMaterials.filter(m => {
          if (activeTab === 'motion') return m.type === 'motion';
          if (activeTab === 'voice') return m.type === 'voice';
          if (activeTab === 'music') return m.type === 'music';
          return false;
      });
      return (
          <div className="flex flex-col h-full bg-[#0C0C0C] text-white animate-in slide-in-from-right-2 fade-in">
              {/* Unified Header & Tabs Container */}
              <div className="bg-[#0C0C0C] z-30 shadow-lg border-b border-white/5">
                  {/* Header */}
                  <div className="px-5 pt-8 pb-3 flex items-center justify-between">
                      <button onClick={() => setMode('editor')} className="p-1 -ml-2 rounded-full hover:bg-white/5 active:scale-95 transition-all"><ChevronLeft className="w-6 h-6 text-slate-400" /></button>
                      <h2 className="font-black text-xl tracking-tight uppercase ml-1">{replacingClipId ? '更换素材' : '我的资源'}</h2>
                      <div className="w-6"></div>
                  </div>
                  {/* Tabs */}
                  <div className="px-5 pb-4">
                      <div className="flex p-1 bg-white/5 border border-white/10 rounded-2xl">
                          {(['motion', 'music', 'voice'] as const).map(tab => (
                              <button key={tab} onClick={() => setActiveTab(tab)} disabled={!!replacingClipId && (
                                  (replacingClipId && clips.find(c=>c.id===replacingClipId)?.trackId === 'motion' && tab !== 'motion') ||
                                  (replacingClipId && clips.find(c=>c.id===replacingClipId)?.trackId === 'audio' && tab !== 'music') ||
                                  (replacingClipId && clips.find(c=>c.id===replacingClipId)?.trackId === 'voice' && tab !== 'voice')
                              )} className={`flex-1 py-2 text-[11px] font-black uppercase tracking-[0.2em] rounded-xl transition-all ${activeTab === tab ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-900/40' : 'text-slate-500 hover:text-slate-300 disabled:opacity-30'}`}>{tab === 'motion' ? '动作' : tab === 'music' ? '音乐' : '语音'}</button>
                          ))}
                      </div>
                  </div>
              </div>

              {/* GRID LAYOUT (Cards) */}
              <div className="flex-1 overflow-y-auto p-5 pb-32">
                  <div className="grid grid-cols-2 gap-4">
                      {displayItems.map(item => {
                          const isSelected = selectedMaterialIds.includes(item.id);
                          const isPreviewing = libraryPreviewId === item.id;
                          
                          return (
                          <div 
                              key={item.id} 
                              onClick={() => handleSelectMaterial(item.id)}
                              className={`relative bg-white/5 backdrop-blur-xl rounded-[2rem] overflow-hidden group cursor-pointer transition-all active:scale-95 border shadow-sm ${isSelected ? 'border-cyan-500 border' : 'border-white/5 hover:border-white/20'}`}
                              style={{ aspectRatio: item.type === 'motion' ? '4/5' : '1/1' }}
                          >
                              {/* Content Preview */}
                              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                  {item.type === 'motion' ? (
                                      <div className="transform scale-[0.45] translate-y-[-10px]">
                                          <VirtualRobot isDancing={false} showStatus={false} />
                                      </div>
                                  ) : (
                                      <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${isPreviewing ? 'bg-cyan-500 text-black' : 'bg-white/10 text-slate-400'}`}>
                                          {item.type === 'music' ? <Music className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                                      </div>
                                  )}
                              </div>

                              {/* Overlay Gradient */}
                              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 pointer-events-none"></div>

                              {/* Preview Button (Center Overlay) - Only for audio/voice */}
                              {item.type !== 'motion' && (
                                  <button 
                                      onClick={(e) => toggleLibraryPreview(e, item.id)}
                                      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center border transition-all shadow-lg z-20 ${isPreviewing ? 'bg-cyan-500 border-cyan-500 text-black' : 'bg-black/40 border-white/20 text-white hover:bg-black/60 opacity-0 group-hover:opacity-100'}`}
                                  >
                                      {isPreviewing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                                  </button>
                              )}

                              {/* Info (Bottom) */}
                              <div className="absolute bottom-0 left-0 right-0 p-4 text-left pointer-events-none">
                                  <h3 className={`font-black text-sm truncate uppercase tracking-wide ${isSelected ? 'text-cyan-400' : 'text-slate-200'}`}>{item.name}</h3>
                                  <div className="flex items-center mt-1 space-x-2">
                                      <span className="text-[10px] font-black text-slate-500">{typeof item.duration === 'number' ? `${item.duration}s` : item.duration}</span>
                                      {item.type === 'motion' && <span className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-slate-400 border border-white/5 uppercase">BVH</span>}
                                  </div>
                              </div>
                          </div>
                      )})}
                  </div>
                  
                  {displayItems.length === 0 && (
                      <div className="text-center py-20 text-slate-500 text-xs uppercase tracking-widest">暂无相关素材</div>
                  )}
              </div>

              {/* Bottom Confirm Bar */}
              <div className="p-5 border-t border-white/5 bg-[#0C0C0C] z-30 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                  <button 
                    onClick={handleStartComposing} 
                    disabled={selectedMaterialIds.length === 0}
                    className={`w-full py-5 rounded-full font-[1000] uppercase tracking-[0.2em] text-[11px] shadow-2xl transition-all active:scale-95 ${selectedMaterialIds.length > 0 ? 'bg-cyan-500 text-black shadow-cyan-900/40' : 'bg-white/10 text-slate-600 cursor-not-allowed'}`}
                  >
                      {replacingClipId ? '确认更换' : `添加 (${selectedMaterialIds.length})`}
                  </button>
              </div>
          </div>
      );
  }

  const selectedClip = clips.find(c => c.id === selectedClipId);
  const isAudioSelected = selectedClip?.trackId === 'audio' || selectedClip?.trackId === 'voice';

  return (
    <div className="flex flex-col h-full bg-[#0C0C0C] text-white relative select-none">
      {/* ... (Editor View kept same) ... */}
      {/* ... (Re-using existing code structure for editor view components) ... */}
      {toastMessage && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-white text-black px-5 py-2.5 rounded-full shadow-2xl flex items-center animate-in fade-in slide-in-from-top-4 duration-300">
              <Check className="w-4 h-4 mr-2 text-green-500" strokeWidth={3} />
              <span className="text-[10px] font-black uppercase tracking-widest">{toastMessage}</span>
          </div>
      )}

      {/* Top Header */}
      <div className="px-5 pt-8 pb-3 bg-[#0C0C0C]/80 backdrop-blur-md border-b border-white/5 flex justify-between items-center z-20 sticky top-0 shadow-lg">
        <button onClick={handleBackAction} className="p-1 -ml-2 rounded-full hover:bg-white/5 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6 text-slate-400" />
        </button>
        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{workTitle || 'NEW TIMELINE'}</div>
        <button 
             onClick={() => setShowDeviceSelector(true)}
             className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center bg-cyan-900/20 border border-cyan-500/40 text-cyan-400 active:scale-95 transition-all shadow-lg shadow-cyan-900/10"
           >
             <Cpu className="w-3.5 h-3.5 mr-1.5" strokeWidth={3} /> 部署
        </button>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 relative bg-[#0C0C0C] flex items-center justify-center overflow-hidden" onClick={handleTimelineBackgroundClick}>
         <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent"></div>
         <div className="transform scale-[0.8]">
            <VirtualRobot isDancing={isPlaying} showStatus={false} />
         </div>
      </div>

      {/* Timeline Panel */}
      <div className="h-[40%] bg-white/5 backdrop-blur-2xl border-t border-white/10 flex flex-col rounded-t-[2.5rem] shadow-2xl relative z-10" onClick={handleTimelineBackgroundClick}>
          {/* Controls */}
          <div className="h-14 border-b border-white/5 flex items-center justify-between px-6" onClick={(e) => e.stopPropagation()}>
              <div className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest">{formatTime(currentTime)} <span className="opacity-30">/ {formatTime(totalDuration)}</span></div>
              <div className="flex items-center space-x-2">
                 <button onClick={handleUndo} disabled={historyIndex <= 0} className={`p-2 rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition-all ${historyIndex <= 0 ? 'opacity-20 pointer-events-none' : ''}`}><Undo className="w-4 h-4" /></button>
                 <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} className={`p-2 rounded-full bg-white/5 hover:bg-white/10 active:scale-90 transition-all ${historyIndex >= history.length - 1 ? 'opacity-20 pointer-events-none' : ''}`}><Redo className="w-4 h-4" /></button>
                 <button onClick={() => setIsPlaying(!isPlaying)} disabled={clips.length === 0} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ml-2 ${clips.length === 0 ? 'bg-white/20 text-white/50 cursor-not-allowed' : 'bg-white text-black hover:scale-110 active:scale-90 shadow-[0_0_20px_rgba(255,255,255,0.2)]'}`}>
                     {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                 </button>
                 {/* Smart Compose Button */}
                 <button 
                    onClick={handleSmartCompose} 
                    disabled={isSmartComposeDisabled || isOptimizing}
                    className={`h-10 px-3 rounded-full flex items-center justify-center transition-all ml-2 space-x-1 border ${isSmartComposeDisabled ? 'bg-white/5 text-slate-600 border-transparent cursor-not-allowed opacity-50' : 'bg-gradient-to-r from-purple-500/20 to-blue-500/20 text-purple-300 border-purple-500/30 hover:border-purple-500/50 active:scale-95 shadow-[0_0_15px_rgba(168,85,247,0.1)]'}`}
                 >
                    {isOptimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {!isSmartComposeDisabled && <span className="text-[10px] font-black uppercase tracking-wider hidden sm:inline">AI</span>}
                 </button>
              </div>
          </div>

          {/* Tracks */}
          <div className="flex-1 overflow-y-auto relative no-scrollbar">
              <div className="flex min-h-full">
                  <div className="w-16 shrink-0 bg-black/40 border-r border-white/5 pt-8 z-20" onClick={(e) => e.stopPropagation()}>
                      <div className="h-14 flex items-center justify-center text-slate-500"><Move className="w-5 h-5" /></div>
                      <div className="h-14 flex items-center justify-center text-slate-500"><Music className="w-5 h-5" /></div>
                      <div className="h-14 flex items-center justify-center text-slate-500"><Mic className="w-5 h-5" /></div>
                  </div>
                  <div className="flex-1 relative pt-8 pb-32" ref={timelineRef}>
                      <div className="absolute top-0 bottom-0 w-[1.5px] bg-cyan-500 z-30 shadow-[0_0_10px_#06b6d4] pointer-events-none transition-all duration-100 ease-linear" style={{ left: `${(currentTime / totalDuration) * 100}%` }}></div>
                      <div className="absolute top-0 left-0 right-0 h-8 border-b border-white/5 flex justify-between text-[8px] text-slate-700 px-2 font-black uppercase tracking-widest select-none"><span>0s</span><span>15s</span><span>30s</span></div>
                      <div className="space-y-2 pr-12">
                          {['motion', 'audio', 'voice'].map((track) => (
                              <div key={track} className="relative h-12 w-full bg-white/5 rounded-r-2xl border border-white/5 overflow-hidden flex items-center group shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
                                 {clips.filter(c => c.trackId === track).map(clip => (
                                     <div 
                                        key={clip.id} 
                                        onMouseDown={(e) => onClipMouseDown(e, clip)}
                                        onTouchStart={(e) => onClipTouchStart(e, clip)}
                                        onClick={(e) => handleClipClick(e, clip)} 
                                        className={`absolute top-1 bottom-1 rounded-xl border-2 shadow-lg transition-all active:brightness-125 cursor-ew-resize flex items-center justify-center text-[9px] font-black uppercase tracking-tighter ${selectedClipId === clip.id ? 'border-white z-50 scale-y-110 shadow-white/10' : 'border-white/10 z-10'} ${clip.color} opacity-80`} 
                                        style={{ left: `${(clip.startTime / totalDuration) * 100}%`, width: `${(clip.duration / totalDuration) * 100}%` }}
                                     >
                                         <span className="truncate px-2 pointer-events-none select-none">{clip.name}</span>
                                     </div>
                                 ))}
                                 <button onClick={(e) => { e.stopPropagation(); openLibrary(track === 'audio' ? 'music' : track as any); }} className="absolute right-0 top-0 bottom-0 w-10 z-30 flex items-center justify-center bg-white/5 hover:bg-white/10 text-slate-600 hover:text-white transition-all"><Plus className="w-4 h-4" /></button>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          </div>

          {/* Action Bar */}
          <div className="h-20 bg-[#0C0C0C] border-t border-white/5 flex items-center justify-center px-4 pb-safe z-40 relative shadow-[0_-10px_30px_rgba(0,0,0,0.5)]" onClick={(e) => e.stopPropagation()}>
              {selectedClipId ? (
                 <div className="flex w-full justify-around items-center animate-in slide-in-from-bottom-2 duration-200">
                      <button onClick={handleReplaceClip} className="flex flex-col items-center space-y-1 group active:scale-95 transition-all"><div className="w-12 h-12 rounded-[1.25rem] bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10"><Repeat className="w-5 h-5 text-slate-400 group-hover:text-white" /></div><span className="text-[10px] font-black text-slate-500 group-hover:text-slate-300 uppercase tracking-widest">更换</span></button>
                      {isAudioSelected && (<button onClick={openTrimModal} className="flex flex-col items-center space-y-1 group active:scale-95 transition-all"><div className="w-12 h-12 rounded-[1.25rem] bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10"><Scissors className="w-5 h-5 text-slate-400 group-hover:text-white" /></div><span className="text-[10px] font-black text-slate-500 group-hover:text-slate-300 uppercase tracking-widest">裁剪</span></button>)}
                      <button onClick={handleDeleteClip} className="flex flex-col items-center space-y-1 group active:scale-95 transition-all"><div className="w-12 h-12 rounded-[1.25rem] bg-red-500/10 border border-red-500/20 flex items-center justify-center group-hover:bg-red-500/20"><Trash2 className="w-5 h-5 text-red-500" /></div><span className="text-[10px] font-black text-red-500/60 group-hover:text-red-400 uppercase tracking-widest">删除</span></button>
                 </div>
              ) : (
                 <div className="flex w-full justify-around items-center">
                    <button onClick={() => openLibrary('motion')} className="flex flex-col items-center group active:scale-90 transition-all"><Move className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" /></button>
                    <button onClick={() => openLibrary('music')} className="flex flex-col items-center group active:scale-90 transition-all"><Music className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" /></button>
                    <button onClick={handleSaveClick} className="w-14 h-14 -mt-10 rounded-full bg-cyan-500 flex items-center justify-center shadow-2xl shadow-cyan-900/60 active:scale-90 transition-all border-4 border-[#0C0C0C]"><Save className="w-6 h-6 text-black" strokeWidth={2.5} /></button>
                    <button onClick={() => openLibrary('voice')} className="flex flex-col items-center group active:scale-90 transition-all"><Mic className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" /></button>
                    <button className="flex flex-col items-center group active:scale-90 transition-all"><Layers className="w-6 h-6 text-slate-500 group-hover:text-white transition-colors" /></button>
                 </div>
              )}
          </div>
      </div>

      {/* Unsaved Changes Warning */}
      {showExitConfirm && (
          <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
              <div className="bg-[#1A1A1A] border border-white/10 w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl text-center">
                  <div className="w-16 h-16 bg-yellow-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-yellow-500"><AlertTriangle className="w-8 h-8" /></div>
                  <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">未保存的更改</h3>
                  <p className="text-[10px] font-black text-slate-500 mb-8 uppercase tracking-widest px-4">退出将丢失当前编排进度。</p>
                  <div className="flex gap-4">
                      <button onClick={() => { setHasChanges(false); setShowExitConfirm(false); onBack(); }} className="flex-1 py-4 bg-white/5 rounded-full text-slate-500 font-black uppercase text-[10px]">放弃离开</button>
                      <button onClick={() => { setShowExitConfirm(false); handleSaveClick(); }} className="flex-1 py-4 bg-cyan-500 rounded-full text-black font-black uppercase text-[10px] shadow-lg shadow-cyan-900/40">保存并退出</button>
                  </div>
              </div>
          </div>
      )}

      {/* Deploy Conflict Warning */}
      {showDeployConfirm && (
          <div className="absolute inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200">
              <div className="bg-[#1A1A1A] border border-white/10 w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl text-center">
                  <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500"><AlertTriangle className="w-8 h-8" /></div>
                  <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tight">设备忙碌中</h3>
                  <p className="text-[10px] font-black text-slate-500 mb-8 uppercase tracking-widest px-2">部分设备正在运行其他任务，是否强制覆盖？</p>
                  <div className="flex gap-4">
                      <button onClick={() => setShowDeployConfirm(false)} className="flex-1 py-4 bg-white/5 rounded-full text-slate-500 font-black uppercase text-[10px]">取消</button>
                      <button onClick={confirmApply} className="flex-1 py-4 bg-red-600 rounded-full text-white font-black uppercase text-[10px] shadow-lg shadow-red-900/40">强制部署</button>
                  </div>
              </div>
          </div>
      )}

      {/* Save Modal */}
      {showSaveModal && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center px-6 animate-in fade-in duration-200">
              <div className="bg-[#1A1A1A] border border-white/10 backdrop-blur-2xl w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-200 text-center">
                  <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tight">保存作品</h3>
                  <input type="text" value={newWorkTitle} onChange={(e) => setNewWorkTitle(e.target.value)} placeholder="请输入作品名称" autoFocus className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-xs font-black uppercase tracking-widest mb-8 outline-none focus:ring-2 focus:ring-cyan-500/50 text-white placeholder-slate-700 transition-all"/>
                  <div className="flex gap-4">
                      <button onClick={() => setShowSaveModal(false)} className="flex-1 py-4 bg-white/5 rounded-full text-slate-500 font-black uppercase text-[10px] active:scale-95 transition-all border border-white/5">取消</button>
                      <button onClick={confirmSaveNew} className="flex-1 py-4 bg-cyan-500 rounded-full text-black font-[1000] uppercase text-[10px] active:scale-95 transition-all shadow-lg shadow-cyan-900/40">确认保存</button>
                  </div>
              </div>
          </div>
      )}

      {/* Trim Modal (Simplified) */}
      {showTrimModal && (
          <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-end justify-center animate-in fade-in duration-200">
              <div className="bg-[#1A1A1A] border-t border-white/10 w-full rounded-t-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
                  <div className="flex justify-between items-center mb-8"><h2 className="text-xl font-black text-white uppercase tracking-tight">裁剪时长</h2><div className="text-cyan-400 font-mono text-xl font-black">{trimDuration}s</div></div>
                  <div className="mb-10 px-2"><input type="range" min="1" max="30" step="1" value={trimDuration} onChange={(e) => setTrimDuration(Number(e.target.value))} className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500"/><div className="flex justify-between text-[10px] font-black text-slate-600 mt-2 uppercase tracking-widest"><span>1s</span><span>30s</span></div></div>
                  <div className="flex gap-4"><button onClick={() => setShowTrimModal(false)} className="flex-1 py-5 bg-white/5 rounded-full text-slate-500 font-black uppercase text-[10px] active:scale-95 transition-all border border-white/5">取消</button><button onClick={handleTrimConfirm} className="flex-1 py-5 bg-cyan-500 rounded-full text-black font-[1000] uppercase text-[10px] active:scale-95 transition-all shadow-xl shadow-cyan-900/40">确认裁剪</button></div>
              </div>
          </div>
      )}

      {/* Device Selector */}
      {showDeviceSelector && (
          <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center animate-in fade-in duration-200">
              <div className="bg-[#1A1A1A] border border-white/10 w-full sm:w-96 rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[80vh] flex flex-col">
                  <div className="flex justify-between items-center mb-6 shrink-0"><h2 className="text-xl font-black text-white uppercase tracking-tight">选择部署设备</h2><button onClick={() => setShowDeviceSelector(false)} className="p-2 rounded-full hover:bg-white/5 active:scale-75 transition-all"><X className="w-6 h-6 text-slate-500" /></button></div>
                  <div className="flex-1 overflow-y-auto mb-8 space-y-3 no-scrollbar pr-1">
                      {availableDevices.length > 0 ? availableDevices.map(device => (
                          <button key={device.id} onClick={() => toggleDeviceSelection(device.id)} className={`w-full p-5 rounded-[1.5rem] border flex items-center justify-between transition-all active:scale-[0.98] ${selectedDevicesForApply.includes(device.id) ? 'bg-cyan-500/10 border-cyan-500/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' : 'bg-white/5 border-white/5 hover:border-white/10'}`}>
                              <div className="flex items-center space-x-4"><div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${selectedDevicesForApply.includes(device.id) ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-900/20' : 'bg-white/5 text-slate-600'}`}><Cpu className="w-6 h-6" /></div><div className="text-left"><div className="font-black text-[11px] text-white uppercase tracking-widest">{device.name}</div><div className="text-[9px] font-black text-slate-600 uppercase tracking-tighter mt-0.5">{device.serialNumber}</div></div></div>
                              {selectedDevicesForApply.includes(device.id) ? <CheckSquare className="w-5 h-5 text-cyan-400" /> : <Square className="w-5 h-5 text-slate-700" />}
                          </button>
                      )) : (<div className="text-center py-10"><p className="text-[10px] font-black uppercase text-slate-600 tracking-widest">暂无在线设备</p></div>)}
                  </div>
                  <button onClick={attemptApply} disabled={selectedDevicesForApply.length === 0} className={`w-full py-5 rounded-full font-[1000] uppercase tracking-[0.2em] transition-all shadow-2xl ${selectedDevicesForApply.length > 0 ? 'bg-cyan-500 text-black shadow-cyan-900/40' : 'bg-white/5 text-slate-700 border border-white/5 cursor-not-allowed'}`}>确认部署 ({selectedDevicesForApply.length})</button>
              </div>
          </div>
      )}
    </div>
  );
};

export default Studio;
