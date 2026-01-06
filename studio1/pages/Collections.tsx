import React, { useState, useRef } from 'react';
import { ChevronLeft, Star, Heart, User, Play, Pause, Mic, Music, Move, Clapperboard, Trash2, CheckCircle, Filter, FileText, Hash, Trash, Check, Download } from 'lucide-react';
import { FeedItem } from '../types';
import VirtualRobot from '../components/VirtualRobot';

interface CollectionsProps {
  onBack: () => void;
  onNavigate: (page: string) => void;
  feedItems: FeedItem[];
  collectedIds: string[];
  onToggleCollect: (id: string) => void;
  voiceList?: any[];
  musicList?: any[];
  motionList?: any[];
  onToggleVoiceCollect?: (id: string) => void;
  onToggleMusicCollect?: (id: string) => void;
  onToggleMotionCollect?: (id: string) => void;
  onDownload?: (item: any) => void;
}

const Collections: React.FC<CollectionsProps> = ({ 
    onBack, 
    onNavigate,
    feedItems, 
    collectedIds,
    onToggleCollect,
    voiceList = [],
    musicList = [],
    motionList = [],
    onToggleVoiceCollect,
    onToggleMusicCollect,
    onToggleMotionCollect,
    onDownload
}) => {
  const [activeTab, setActiveTab] = useState<'templates' | 'motion' | 'music' | 'voice'>('templates');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [downloadingItems, setDownloadingItems] = useState<Record<string, number>>({});
  const [downloadedIds, setDownloadedIds] = useState<string[]>([]);

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressTriggered = useRef(false);

  const togglePlay = (id: string) => {
    setPlayingId(playingId === id ? null : id);
  };

  const handlePointerDown = (id: string) => {
      isLongPressTriggered.current = false;
      longPressTimer.current = setTimeout(() => {
          isLongPressTriggered.current = true;
          setIsSelectionMode(true);
          setSelectedIds(prev => prev.includes(id) ? prev : [...prev, id]);
          if (navigator.vibrate) navigator.vibrate(50);
      }, 500);
  };

  const handlePointerUp = () => {
      if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
          longPressTimer.current = null;
      }
  };

  const handleCardClick = (item: any) => {
      if (isLongPressTriggered.current) return;

      if (isSelectionMode) {
          setSelectedIds(prev => prev.includes(item.id) ? prev.filter(x => x !== item.id) : [...prev, item.id]);
      } else {
          if (activeTab === 'templates' || activeTab === 'motion') {
              setPreviewItem(item);
          } else if (activeTab === 'music' || activeTab === 'voice') {
              togglePlay(item.id);
          }
      }
  };

  const handleBackgroundClick = () => {
      if (isSelectionMode) {
          setIsSelectionMode(false);
          setSelectedIds([]);
      }
  };

  const handleBatchDelete = () => {
      if (selectedIds.length > 0) {
          selectedIds.forEach(id => {
              if (activeTab === 'templates') onToggleCollect(id);
              else if (activeTab === 'motion' && onToggleMotionCollect) onToggleMotionCollect(id);
              else if (activeTab === 'music' && onToggleMusicCollect) onToggleMusicCollect(id);
              else if (activeTab === 'voice' && onToggleVoiceCollect) onToggleVoiceCollect(id);
          });
          setSelectedIds([]);
          setIsSelectionMode(false);
      }
  };

  const handleDownloadClick = (e: React.MouseEvent, item: any) => {
      e.stopPropagation();
      if (downloadingItems[item.id] !== undefined || downloadedIds.includes(item.id)) return;
      setDownloadingItems(prev => ({ ...prev, [item.id]: 0 }));
      const interval = setInterval(() => {
          setDownloadingItems(prev => {
              const currentProgress = prev[item.id];
              if (currentProgress >= 100) {
                  clearInterval(interval);
                  if (onDownload) onDownload(item);
                  setDownloadedIds(prevIds => [...prevIds, item.id]);
                  setTimeout(() => {
                      setDownloadingItems(current => {
                          const newState = { ...current };
                          delete newState[item.id];
                          return newState;
                      });
                  }, 500);
                  return prev;
              }
              return { ...prev, [item.id]: currentProgress + 10 };
          });
      }, 100);
  };

  const collectedTemplates = feedItems.filter(item => collectedIds.includes(item.id));
  const collectedMotions = motionList.filter(item => item.isCollected);
  const collectedMusic = musicList.filter(item => item.isCollected);
  const collectedVoices = voiceList.filter(item => item.isCollected);

  const getTags = (item: any) => item.tags || ['娱乐', '舞蹈', '热门'];

  const EmptyState = ({ text }: { text: string }) => (
      <div className="flex flex-col items-center justify-center py-32 text-slate-600">
        <Star className="w-20 h-20 mb-6 opacity-10" />
        <p className="text-[10px] font-black uppercase tracking-widest mb-6">{text}</p>
        <button onClick={() => onNavigate('creative')} className="text-cyan-500 text-[11px] font-[1000] uppercase tracking-[0.2em] bg-cyan-900/10 px-8 py-3.5 rounded-full border border-cyan-500/30 active:scale-95 transition-all shadow-lg">去灵感中心逛逛</button>
      </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#0C0C0C] text-white relative select-none" onClick={handleBackgroundClick}>
      {/* 1. Header */}
      <div className="px-5 pt-8 pb-3 bg-[#0C0C0C]/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between sticky top-0 z-30 shadow-lg">
        <div className="flex items-center">
            <button onClick={onBack} className="p-1 -ml-2 rounded-full hover:bg-white/5 active:scale-95 transition-all">
                <ChevronLeft className="w-6 h-6 text-slate-400" />
            </button>
            <h1 className="text-xl font-black tracking-tight text-white uppercase ml-1">我的收藏</h1>
        </div>
        {isSelectionMode && (
            <button onClick={(e) => { e.stopPropagation(); setIsSelectionMode(false); setSelectedIds([]); }} className="text-[10px] font-[1000] text-slate-300 uppercase tracking-widest bg-white/10 px-4 py-2.5 rounded-full active:scale-95 transition-all">完成</button>
        )}
      </div>

      {/* 2. Top Tabs */}
      <div className="flex px-5 py-4 bg-[#0C0C0C] sticky top-[60px] z-20 space-x-4 overflow-x-auto no-scrollbar border-b border-white/5">
          {[
             { id: 'templates', label: '模版', icon: FileText },
             { id: 'motion', label: '动作', icon: Move },
             { id: 'music', label: '音乐', icon: Music },
             { id: 'voice', label: '语音', icon: Mic },
          ].map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${activeTab === tab.id ? 'bg-cyan-500 text-black border-cyan-500 shadow-lg shadow-cyan-900/20' : 'bg-white/5 text-slate-500 border-transparent hover:bg-white/10'}`}
              >
                  <tab.icon className="w-3.5 h-3.5 mr-1.5" strokeWidth={2.5} />
                  {tab.label}
              </button>
          ))}
      </div>

      {/* 3. Content */}
      <div className="flex-1 overflow-y-auto p-5 pb-32">
          {activeTab === 'templates' && (
              collectedTemplates.length > 0 ? (
                 <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-2 duration-300">
                     {collectedTemplates.map((item) => {
                         const isSelected = selectedIds.includes(item.id);
                         return (
                         <div key={item.id} onPointerDown={() => handlePointerDown(item.id)} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} onClick={(e) => { e.stopPropagation(); handleCardClick(item); }} className={`relative aspect-[4/5] bg-white/5 backdrop-blur-xl rounded-[2.25rem] overflow-hidden group active:scale-95 transition-all border shadow-sm ${isSelected ? 'border-cyan-500 border-2' : 'border-white/10 hover:border-white/20'}`}>
                             <div className="absolute inset-0 bg-black/40 flex items-center justify-center"><div className="transform scale-[0.55] group-hover:scale-[0.58] transition-transform duration-[2s]"><VirtualRobot isDancing={false} showStatus={false} /></div></div>
                             {isSelectionMode && (<div className="absolute top-4 right-4 z-20 pointer-events-none"><div className={`w-6 h-6 rounded-full border flex items-center justify-center backdrop-blur shadow-xl ${isSelected ? 'bg-cyan-500 border-cyan-500' : 'bg-black/40 border-white/30'}`}>{isSelected && <Check className="w-3.5 h-3.5 text-black" strokeWidth={4} />}</div></div>)}
                             <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 p-5 flex flex-col justify-end text-left pointer-events-none"><div className="flex items-center text-[9px] font-black text-white/50 mb-1.5 uppercase tracking-widest"><User className="w-2.5 h-2.5 mr-1.5" strokeWidth={3} /> {item.author}</div><h3 className="font-black text-sm text-slate-200 line-clamp-2 leading-tight">{item.title}</h3><div className="flex justify-between items-center mt-4 text-[9px] font-black text-slate-500"><span className="flex items-center"><Heart className={`w-3 h-3 mr-1 ${item.isLiked ? 'text-red-400 fill-current' : ''}`} strokeWidth={3} /> {item.likes}</span><span className="bg-white/5 px-1.5 py-0.5 rounded">{item.duration}</span></div></div>
                         </div>
                     )})}
                 </div>
              ) : <EmptyState text="收藏库为空" />
          )}

          {activeTab === 'motion' && (
              collectedMotions.length > 0 ? (
                 <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-2 duration-300">
                    {collectedMotions.map(item => {
                        const isSelected = selectedIds.includes(item.id);
                        return (
                        <div key={item.id} onPointerDown={() => handlePointerDown(item.id)} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} onClick={(e) => { e.stopPropagation(); handleCardClick(item); }} className={`relative aspect-square bg-white/5 backdrop-blur-xl rounded-[2.25rem] overflow-hidden group active:scale-95 transition-all border shadow-sm ${isSelected ? 'border-cyan-500 border-2' : 'border-white/10 hover:border-white/20'}`}>
                            <div className="absolute inset-0 flex items-center justify-center transform scale-[0.45] translate-y-[-10px] group-hover:scale-[0.48] transition-transform duration-700"><VirtualRobot isDancing={false} showStatus={false} /></div>
                            <div className="absolute top-4 right-4 z-20 flex flex-col space-y-2">{isSelectionMode ? (<div className={`w-6 h-6 rounded-full border flex items-center justify-center backdrop-blur shadow-xl ${isSelected ? 'bg-cyan-500 border-cyan-500' : 'bg-black/40 border-white/30'}`}>{isSelected && <Check className="w-3.5 h-3.5 text-black" strokeWidth={4} />}</div>) : (<div onClick={(e) => handleDownloadClick(e, item)} className="w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:bg-black/60 active:scale-90 transition-all border border-white/10 shadow-lg relative overflow-hidden">{downloadingItems[item.id] !== undefined ? (<><div className="absolute bottom-0 left-0 right-0 bg-blue-500/30 transition-all" style={{ height: `${downloadingItems[item.id]}%` }}></div><span className="text-[8px] font-bold z-10">{downloadingItems[item.id]}%</span></>) : downloadedIds.includes(item.id) ? (<CheckCircle className="w-4 h-4 text-blue-400" />) : (<Download className="w-4 h-4 text-white/70" />)}</div>)}</div>
                            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 p-5 flex flex-col justify-end text-left"><h3 className="font-[1000] text-[12px] text-slate-200 truncate uppercase tracking-widest">{item.name}</h3><p className="text-[10px] text-slate-500 font-black mt-1 uppercase">{item.duration}</p></div>
                        </div>
                    )})}
                 </div>
              ) : <EmptyState text="动作收藏为空" />
          )}

          {activeTab === 'music' && (
              collectedMusic.length > 0 ? (
                 <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-2 duration-300">
                     {collectedMusic.map(item => {
                          const isSelected = selectedIds.includes(item.id);
                          const isCurrentlyPlaying = playingId === item.id;
                          return (
                          <div key={item.id} onPointerDown={() => handlePointerDown(item.id)} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} onClick={(e) => { e.stopPropagation(); handleCardClick(item); }} className={`relative aspect-square rounded-[2.25rem] overflow-hidden group text-left border shadow-sm ${isSelected ? 'border-cyan-500 border-2 bg-white/5' : (isCurrentlyPlaying ? 'border-cyan-500 bg-cyan-500/5 shadow-[0_0_20px_rgba(6,182,212,0.2)]' : 'border-white/10 bg-white/5')}`}>
                              <img src={`https://picsum.photos/seed/${item.id}music/400/400`} alt={item.title} className="w-full h-full object-cover opacity-50 transition-transform duration-[2s] group-hover:scale-110" />
                              <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90 p-5 flex flex-col justify-end">
                                   <div className="absolute top-4 right-4 z-20">{isSelectionMode ? (<div className={`w-6 h-6 rounded-full border flex items-center justify-center backdrop-blur shadow-xl ${isSelected ? 'bg-cyan-500 border-cyan-500' : 'bg-black/40 border-white/30'}`}>{isSelected && <Check className="w-3.5 h-3.5 text-black" strokeWidth={4} />}</div>) : (<div onClick={(e) => handleDownloadClick(e, item)} className="w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:bg-black/60 active:scale-90 transition-all border border-white/10 shadow-lg relative overflow-hidden">{downloadingItems[item.id] !== undefined ? (<><div className="absolute bottom-0 left-0 right-0 bg-purple-500/30 transition-all" style={{ height: `${downloadingItems[item.id]}%` }}></div><span className="text-[8px] font-bold z-10">{downloadingItems[item.id]}%</span></>) : downloadedIds.includes(item.id) ? (<CheckCircle className="w-4 h-4 text-purple-400" />) : (<Download className="w-4 h-4 text-white/70" />)}</div>)}</div>
                                   {!isSelectionMode && (<div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 transition-all ${isCurrentlyPlaying ? 'opacity-100 scale-100 bg-cyan-500 border-cyan-400 text-black' : 'opacity-0 scale-75 group-hover:opacity-100'}`}>{isCurrentlyPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 ml-0.5 fill-current" />}</div>)}
                                   <h3 className="font-[1000] text-[12px] text-slate-200 truncate uppercase tracking-widest">{item.title}</h3><p className="text-[10px] text-slate-500 font-black mt-1 uppercase">{item.author}</p>
                              </div>
                          </div>
                      )})}
                 </div>
              ) : <EmptyState text="音乐收藏为空" />
          )}

          {activeTab === 'voice' && (
              collectedVoices.length > 0 ? (
                 <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-bottom-2 duration-300">
                    {collectedVoices.map(item => {
                        const isSelected = selectedIds.includes(item.id);
                        const isCurrentlyPlaying = playingId === item.id;
                        return (
                        <div key={item.id} onPointerDown={() => handlePointerDown(item.id)} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp} onClick={(e) => { e.stopPropagation(); handleCardClick(item); }} className={`relative aspect-square rounded-[2.25rem] overflow-hidden group text-left border shadow-sm ${isSelected ? 'border-cyan-500 border-2 bg-white/5' : (isCurrentlyPlaying ? 'border-cyan-500 bg-cyan-500/5 shadow-[0_0_20px_rgba(6,182,212,0.2)]' : 'border-white/10 bg-white/5')}`}>
                            <div className="absolute inset-0 flex items-center justify-center"><Mic className={`w-12 h-12 ${isCurrentlyPlaying ? 'text-cyan-500 opacity-40' : 'text-slate-800 opacity-20'}`} strokeWidth={1} /></div>
                            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/90 p-5 flex flex-col justify-end">
                               <div className="absolute top-4 right-4 z-20">{isSelectionMode ? (<div className={`w-6 h-6 rounded-full border flex items-center justify-center backdrop-blur shadow-xl ${isSelected ? 'bg-cyan-500 border-cyan-500' : 'bg-black/40 border-white/30'}`}>{isSelected && <Check className="w-3.5 h-3.5 text-black" strokeWidth={4} />}</div>) : (<div onClick={(e) => handleDownloadClick(e, item)} className="w-8 h-8 rounded-full bg-black/40 backdrop-blur flex items-center justify-center hover:bg-black/60 active:scale-90 transition-all border border-white/10 shadow-lg relative overflow-hidden">{downloadingItems[item.id] !== undefined ? (<><div className="absolute bottom-0 left-0 right-0 bg-green-500/30 transition-all" style={{ height: `${downloadingItems[item.id]}%` }}></div><span className="text-[8px] font-bold z-10">{downloadingItems[item.id]}%</span></>) : downloadedIds.includes(item.id) ? (<CheckCircle className="w-4 h-4 text-green-400" />) : (<Download className="w-4 h-4 text-white/70" />)}</div>)}</div>
                               {!isSelectionMode && (<div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 transition-all ${isCurrentlyPlaying ? 'opacity-100 scale-100 bg-cyan-500 border-cyan-400 text-black' : 'opacity-0 scale-75 group-hover:opacity-100'}`}>{isCurrentlyPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 ml-0.5 fill-current" />}</div>)}
                               <h3 className="font-[1000] text-[12px] text-slate-200 truncate uppercase tracking-widest">{item.title}</h3><p className="text-[10px] text-slate-500 font-black mt-1 uppercase truncate">{item.text}</p>
                            </div>
                        </div>
                    )})}
                 </div>
              ) : <EmptyState text="语音收藏为空" />
          )}
      </div>

      {/* 4. Batch Delete Bar (Overlaying Global Nav) */}
      {isSelectionMode && (
          <div className="absolute bottom-20 left-0 right-0 z-50 px-6 pb-6 animate-in slide-in-from-bottom-10 duration-300">
              <button onClick={handleBatchDelete} disabled={selectedIds.length === 0} className={`w-full py-4 rounded-full font-[1000] uppercase tracking-widest text-[11px] flex items-center justify-center space-x-2 transition-all shadow-2xl ${selectedIds.length > 0 ? 'bg-red-600 text-white shadow-red-900/50' : 'bg-[#1A1A1A] text-slate-500 cursor-not-allowed border border-white/10'}`}>
                  <Trash className="w-4 h-4" />
                  <span>移除收藏 ({selectedIds.length})</span>
              </button>
          </div>
      )}

      {/* Preview Modal for Templates & Motions */}
      {previewItem && (
        <div className="fixed inset-0 z-[60] bg-[#0C0C0C] flex flex-col animate-in slide-in-from-right duration-300">
            <div className="absolute top-8 left-0 right-0 px-6 flex justify-between items-center z-20">
                <button onClick={() => setPreviewItem(null)} className="p-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-full active:scale-90 transition-all"><ChevronLeft className="w-6 h-6 text-white" /></button>
                <button onClick={() => { if (activeTab === 'templates') onToggleCollect(previewItem.id); else if (activeTab === 'motion' && onToggleMotionCollect) onToggleMotionCollect(previewItem.id); setPreviewItem(null); }} className="px-4 py-2 bg-red-500/10 border border-red-500/50 rounded-full active:scale-90 transition-all flex items-center text-[10px] font-black uppercase tracking-widest text-red-500"><Trash2 className="w-3.5 h-3.5 mr-1.5" /> 移除</button>
            </div>
            <div className="flex-1 relative flex items-center justify-center overflow-hidden"><div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent"></div><VirtualRobot isDancing={true} showStatus={false} />
                <div className="absolute bottom-0 left-0 right-0 p-8 pb-32 bg-gradient-to-t from-black via-black/90 to-transparent">
                    <div className="flex items-center space-x-2 mb-3"><span className="bg-cyan-500 text-black px-2 py-0.5 rounded text-[9px] font-[1000] uppercase tracking-[0.1em]">官方素材</span>{previewItem.author && <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center"><User className="w-3 h-3 mr-1" /> {previewItem.author}</span>}</div>
                    <h2 className="text-3xl font-[1000] uppercase text-white mb-3 tracking-tight leading-none">{previewItem.title || previewItem.name}</h2>
                    <p className="text-[11px] font-medium text-slate-400 leading-relaxed tracking-wide mb-6 line-clamp-3">{previewItem.desc || '这是一个精彩的机器人动作编排，适用于多种场景。包含自定义表情与语音同步。'}</p>
                    <div className="flex flex-wrap gap-2 mb-6">{getTags(previewItem).map((tag: string) => (<div key={tag} className="flex items-center bg-white/5 border border-white/10 px-3 py-1 rounded-full"><Hash className="w-2.5 h-2.5 text-slate-500 mr-1" /><span className="text-[9px] font-black text-slate-300 uppercase tracking-wider">{tag}</span></div>))}</div>
                    <div className="flex items-center space-x-4 border-t border-white/10 pt-4"><div className="text-center"><div className="text-[14px] font-[1000] text-white">{previewItem.duration}</div><div className="text-[8px] font-black text-slate-600 uppercase tracking-widest">DURATION</div></div><div className="w-px h-6 bg-white/10"></div><div className="text-center"><div className="text-[14px] font-[1000] text-white">{previewItem.likes || 0}</div><div className="text-[8px] font-black text-slate-600 uppercase tracking-widest">LIKES</div></div></div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Collections;