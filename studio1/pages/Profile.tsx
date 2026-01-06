import React, { useState, useRef, useEffect } from 'react';
import { 
    Settings, ChevronRight, LogOut, CreditCard, HelpCircle, Star, MessageSquare, Send, 
    Battery, Zap, Music, Globe, Signal, Menu, X, Router, Wifi, Gamepad2, Activity, 
    Smartphone, Edit3, CheckCircle, AlertCircle, Trash2, RefreshCw, Link, ChevronLeft,
    Smile, Ghost, Sparkles, User as UserIcon, Plus, Mic, Palette, Tag, Sliders,
    ScanLine, Power, MessageCircle
} from 'lucide-react';
import VirtualRobot from '../components/VirtualRobot';
import { Device, DeploymentStatus } from '../types';

interface ProfileProps {
    onNavigate?: (page: string, id?: string) => void;
    initialShowSidebar?: boolean;
    devices?: Device[];
    deviceDeployments?: Record<string, DeploymentStatus>;
    previewDeviceId?: string | null;
}

const Profile: React.FC<ProfileProps> = ({ 
    onNavigate, 
    initialShowSidebar = false, 
    devices = [],
    deviceDeployments = {},
    previewDeviceId
}) => {
  const [robotAction, setRobotAction] = useState<'idle' | 'wave' | 'groove' | 'cute' | 'wild' | 'elegant' | 'weird'>('idle');
  const [showSidebar, setShowSidebar] = useState(initialShowSidebar);
  const [currentDeviceIndex, setCurrentDeviceIndex] = useState(0);
  const [roleMessage, setRoleMessage] = useState<string | null>(null);
  
  // Persistent Roles per Device ID
  const [deviceRoles, setDeviceRoles] = useState<Record<string, string>>({});
  
  const [activeRoleId, setActiveRoleId] = useState<string | null>(null);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const [connectionMode, setConnectionMode] = useState<'wifi' | 'ap'>('wifi');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [remoteId, setRemoteId] = useState('');
  const [isRemoteBound, setIsRemoteBound] = useState(true);

  // Modals
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [showRemoteModal, setShowRemoteModal] = useState(false);
  const [showPersonalityModal, setShowPersonalityModal] = useState(false);

  const touchStartX = useRef(0);

  // --- Role Play Data ---
  const roles = [
      { id: 'weird', name: '怪叔叔', icon: Ghost, msg: '嘿嘿...小朋友...' },
      { id: 'cute', name: '萝莉', icon: Smile, msg: '欧尼酱~ 抱抱!' },
      { id: 'wild', name: '原始人', icon: Zap, msg: '乌拉! 乌拉!!' },
      { id: 'elegant', name: '御姐', icon: Sparkles, msg: '嗯？有事找我吗？' },
  ];

  // --- Floating Skill Bubbles ---
  const floatingSkills = [
      { id: 'fs1', label: '和我讲英文试试', icon: Globe, action: 'elegant', response: 'Hello there! Let\'s chat.', pos: 'top-[18%] left-[6%]' },
      { id: 'fs2', label: '想和我握手吗', icon: HandIcon, action: 'wave', response: '很高兴认识你！', pos: 'top-[28%] right-[4%]' },
      { id: 'fs3', label: '展示一下开心', icon: Smile, action: 'cute', response: '今天心情超级好！✨', pos: 'bottom-[32%] left-[10%]' },
  ];

  function HandIcon(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>;
  }

  const currentDevice = devices.length > 0 ? devices[currentDeviceIndex] : null;
  const isOffline = currentDevice ? currentDevice.status !== '在线' : true;

  // Initialize Default Roles and Sync State
  useEffect(() => {
    if (currentDevice) {
        // Load saved role for this specific device, default to 'cute'
        const savedRole = deviceRoles[currentDevice.id] || 'cute';
        setActiveRoleId(savedRole);
        
        // Match visual animation to role
        const animationMap: any = { 'weird': 'weird', 'cute': 'cute', 'wild': 'wild', 'elegant': 'elegant' };
        setRobotAction(animationMap[savedRole] || 'idle');
    }
  }, [currentDeviceIndex, currentDevice, deviceRoles]);

  const handlePrevDevice = () => {
      setSlideDirection('prev');
      setCurrentDeviceIndex(prev => prev > 0 ? prev - 1 : devices.length - 1);
  };

  const handleNextDevice = () => {
      setSlideDirection('next');
      setCurrentDeviceIndex(prev => prev < devices.length - 1 ? prev + 1 : 0);
  };

  const triggerRole = (roleId: string, msg: string) => {
      if (isOffline) {
          setRoleMessage('设备离线');
          setTimeout(() => setRoleMessage(null), 1500);
          return;
      }
      
      // Save role choice for the current device
      if (currentDevice) {
          setDeviceRoles(prev => ({ ...prev, [currentDevice.id]: roleId }));
      }
      
      setRoleMessage(msg);
      setTimeout(() => setRoleMessage(null), 3000);
  };

  const triggerQuickSkill = (skill: typeof floatingSkills[0]) => {
      if (isOffline) return;
      setRobotAction(skill.action as any);
      setRoleMessage(skill.response);
      setTimeout(() => {
          setRoleMessage(null);
          // Return to device's persistent persona animation
          const persona = deviceRoles[currentDevice?.id || ''] || 'cute';
          const animationMap: any = { 'weird': 'weird', 'cute': 'cute', 'wild': 'wild', 'elegant': 'elegant' };
          setRobotAction(animationMap[persona] || 'idle');
      }, 3000);
  };

  return (
    <div className="h-full w-full bg-[#050505] overflow-y-auto pb-32 text-white selection:bg-cyan-500/30 relative flex flex-col">
      {/* Sidebar */}
      <div className={`fixed inset-0 bg-black/60 z-40 transition-opacity backdrop-blur-sm ${showSidebar ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setShowSidebar(false)} />
      <div className={`fixed inset-y-0 left-0 w-[75%] max-w-[320px] bg-[#121212] z-50 transform transition-transform duration-300 shadow-2xl border-r border-white/5 flex flex-col ${showSidebar ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6 pt-10 border-b border-white/5 bg-gradient-to-b from-[#1A1A1A] to-[#121212]">
              <div className="flex items-center space-x-4 mb-4">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=DaYuanYuan" className="w-14 h-14 rounded-full border-2 border-cyan-500/30 p-0.5" alt="Avatar" />
                  <div>
                      <h2 className="text-lg font-black text-white tracking-tight">大圆圆</h2>
                      <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-[9px] font-black uppercase tracking-wider rounded border border-amber-500/30">Pro Member</span>
                  </div>
              </div>
          </div>
          <div className="flex-1 p-4 space-y-2">
              {[{ id: 'works-published', label: '发布的作品', icon: Send, color: 'text-cyan-400' }, { id: 'collections', label: '我的收藏', icon: Star, color: 'text-yellow-400' }, { id: 'wallet', label: '我的钱包', icon: CreditCard, color: 'text-green-400' }].map(item => (
                  <button key={item.id} onClick={() => onNavigate && onNavigate(item.id)} className="w-full p-4 flex items-center justify-between rounded-xl hover:bg-white/5 transition-all text-slate-300 hover:text-white">
                      <div className="flex items-center space-x-4"><item.icon className={`w-5 h-5 ${item.color}`} /> <span className="text-sm font-bold">{item.label}</span></div>
                      <ChevronRight className="w-4 h-4 text-slate-700" />
                  </button>
              ))}
          </div>
      </div>

      {/* HERO SECTION */}
      <div className="relative h-[72%] min-h-[420px] w-full bg-gradient-to-b from-[#1a1a1a] to-[#0C0C0C] flex flex-col items-center justify-center overflow-hidden shrink-0">
          {/* Background Elements */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[100px] transition-all duration-1000 ${isOffline ? 'bg-white/5' : 'bg-cyan-500/5'}`} />
          <div className="absolute inset-0 bg-[linear-gradient(transparent_1px,_#ffffff05_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

          {/* HUD Top Bar */}
          <div className="absolute top-0 left-0 right-0 p-5 pt-10 flex justify-between items-center z-30">
              <button onClick={() => setShowSidebar(true)} className="w-10 h-10 rounded-full border border-white/20 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=DaYuanYuan" className="w-full h-full" alt="Avatar" /></button>
              <div className="flex items-center space-x-2 bg-black/30 backdrop-blur border border-white/10 px-4 py-2 rounded-full shadow-2xl">
                  <div className={`w-1.5 h-1.5 rounded-full ${isOffline ? 'bg-slate-500' : 'bg-green-500 animate-pulse'}`} />
                  <span className="text-[10px] font-black uppercase text-white tracking-widest">{isOffline ? '设备离线' : '设备在线'}</span>
              </div>
              <div className="flex items-center space-x-1 text-green-400 bg-green-900/20 px-2 py-1 rounded-lg border border-green-500/20">
                  <Battery className="w-3 h-3 fill-current" />
                  <span className="text-[9px] font-mono font-bold">{currentDevice?.battery || 0}%</span>
              </div>
          </div>

          {/* ROBOT VISUAL AREA */}
          <div className="relative z-10 w-full h-full flex items-center justify-center">
              
              {/* Floating Quick Skills Bubbles */}
              {!isOffline && currentDevice && floatingSkills.map((skill, idx) => (
                  <button
                      key={skill.id}
                      onClick={() => triggerQuickSkill(skill)}
                      className={`absolute ${skill.pos} z-30 flex items-center space-x-1.5 bg-white/5 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full shadow-xl hover:bg-white/10 active:scale-95 transition-all animate-in zoom-in duration-500`}
                      style={{ animationDelay: `${idx * 200 + 400}ms` }}
                  >
                      <skill.icon className="w-3 h-3 text-cyan-300" />
                      <span className="text-[9px] font-black text-white uppercase tracking-tighter">{skill.label}</span>
                  </button>
              ))}

              <div key={currentDevice?.id || 'empty'} className={`transform transition-all duration-500 w-full h-full flex items-center justify-center ${slideDirection === 'next' ? 'anim-slide-next' : 'anim-slide-prev'}`}>
                  <div className="transform scale-[1.15] translate-y-6">
                      <VirtualRobot isDancing={robotAction !== 'idle'} animationStyle={robotAction} showStatus={false} isOffline={isOffline} />
                  </div>
              </div>

              {devices.length > 1 && (
                  <>
                      <button onClick={handlePrevDevice} className="absolute left-2 p-4 text-white/10 hover:text-white/30 active:scale-90"><ChevronLeft className="w-8 h-8" /></button>
                      <button onClick={handleNextDevice} className="absolute right-2 p-4 text-white/10 hover:text-white/30 active:scale-90"><ChevronRight className="w-8 h-8" /></button>
                  </>
              )}

              {roleMessage && (
                  <div className="absolute top-1/4 animate-in zoom-in slide-in-from-bottom-4 duration-300 z-30 pointer-events-none">
                      <div className="bg-white/90 backdrop-blur text-black px-5 py-3 rounded-2xl rounded-bl-none font-bold text-xs shadow-2xl relative border border-white/50">
                          {roleMessage}
                          <div className="absolute bottom-0 left-0 w-3 h-3 bg-white/90 translate-y-1/2 -translate-x-1/4 rotate-45" />
                      </div>
                  </div>
              )}
          </div>
      </div>

      {/* BOTTOM SHEET */}
      <div className="flex-1 bg-[#0C0C0C] relative z-20 -mt-12 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.5)] flex flex-col">
          {/* Persona Deck */}
          <div className="absolute -top-10 left-5 right-5 h-20 z-30">
              <div className="w-full h-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-[1.5rem] shadow-2xl flex items-center p-2 overflow-x-auto no-scrollbar">
                  <div className="flex space-x-2 px-1">
                      {roles.map(role => {
                          const isActive = activeRoleId === role.id;
                          return (
                              <button 
                                key={role.id}
                                onClick={() => triggerRole(role.id, role.msg)}
                                disabled={isOffline}
                                className={`flex-shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center transition-all border 
                                  ${isOffline ? 'opacity-30 grayscale cursor-not-allowed bg-white/5' : 
                                    isActive ? 'bg-white text-black border-white scale-105 shadow-xl' : 
                                    'bg-white/5 border-white/10 text-slate-500 hover:bg-white/10'}`}
                              >
                                  <role.icon className={`w-5 h-5 mb-1 ${isActive ? 'text-black' : 'text-current opacity-80'}`} />
                                  <span className={`text-[8px] font-black uppercase tracking-wide`}>{role.name}</span>
                              </button>
                          )
                      })}
                      <button onClick={() => setShowPersonalityModal(true)} disabled={isOffline} className="flex-shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center bg-white/5 border border-dashed border-white/20 text-slate-500 hover:text-white"><Sliders className="w-5 h-5 mb-1" /><span className="text-[8px] font-black uppercase">自定义</span></button>
                  </div>
              </div>
          </div>

          {/* Controls Panel */}
          <div className="flex-1 pt-14 px-5 space-y-4">
              <button onClick={() => onNavigate && onNavigate('devices')} className={`w-full bg-white/5 rounded-2xl p-4 border border-white/5 flex items-center justify-between hover:bg-white/10 transition-all ${isOffline ? 'opacity-60' : ''}`}>
                  <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isOffline ? 'bg-slate-800 text-slate-500' : 'bg-gradient-to-br from-cyan-900/30 to-blue-900/30 text-cyan-400'}`}><Smartphone className="w-4 h-4" /></div>
                      <div className="text-left">
                          <h3 className="text-xs font-black text-white uppercase tracking-wide">{currentDevice?.name || '未连接'}</h3>
                          <div className="text-[9px] font-mono text-slate-500">SN: {currentDevice?.serialNumber || '---'}</div>
                      </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-700" />
              </button>

              <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setShowConnectionModal(true)} className="bg-white/5 rounded-[1.5rem] p-4 border border-white/5 flex flex-col justify-between items-start h-28 hover:bg-white/10 transition-all">
                      <div className={`p-2 rounded-xl ${connectionMode === 'wifi' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-purple-500/20 text-purple-400'}`}>{connectionMode === 'wifi' ? <Wifi className="w-5 h-5" /> : <Router className="w-5 h-5" />}</div>
                      <div><div className="text-[9px] font-black text-slate-400 uppercase tracking-wider">连接模式</div><div className="text-xs font-black text-white mt-0.5 uppercase">{connectionMode}</div></div>
                  </button>
                  <button onClick={() => setShowRemoteModal(true)} className="bg-white/5 rounded-[1.5rem] p-4 border border-white/5 flex flex-col justify-between items-start h-28 hover:bg-white/10 transition-all">
                      <div className={`p-2 rounded-xl ${isRemoteBound ? 'bg-green-500/20 text-green-400' : 'bg-slate-800 text-slate-500'}`}><Gamepad2 className="w-5 h-5" /></div>
                      <div><div className="text-[9px] font-black text-slate-400 uppercase tracking-wider">物理遥控</div><div className="text-xs font-black text-white mt-0.5 uppercase">{isRemoteBound ? '已绑定' : '未连接'}</div></div>
                  </button>
              </div>

              <button onClick={() => { if(!isOffline) { setIsDiagnosing(true); setTimeout(() => setIsDiagnosing(false), 2000); } }} className="w-full bg-white/5 rounded-[1.5rem] p-4 border border-white/5 flex items-center justify-between hover:bg-white/10 transition-all">
                  <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-lg ${isDiagnosing ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-800/50 text-slate-400'}`}>{isDiagnosing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ScanLine className="w-5 h-5" />}</div>
                      <div className="text-left"><div className="text-xs font-black text-white uppercase tracking-wider">系统自检</div><div className="text-[9px] text-slate-500 uppercase">{isDiagnosing ? '正在扫描硬件...' : '全部状态正常'}</div></div>
                  </div>
                  <Activity className="w-4 h-4 text-slate-700" />
              </button>
          </div>
      </div>

      {/* Shared Modal Logic (Simulated) */}
      {showPersonalityModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-end justify-center p-6 animate-in slide-in-from-bottom">
            <div className="bg-[#1A1A1A] w-full max-w-sm rounded-[2.5rem] border border-white/10 p-8 shadow-2xl relative">
                <button onClick={() => setShowPersonalityModal(false)} className="absolute top-6 right-6 p-2 rounded-full bg-white/5 text-slate-400"><X className="w-5 h-5" /></button>
                <div className="text-center mb-8">
                    <h3 className="text-xl font-black text-white uppercase tracking-tight">自定义人格</h3>
                    <p className="text-[10px] text-slate-500 font-bold mt-2 uppercase tracking-widest">设定机器人的独特音色与性格</p>
                </div>
                <div className="space-y-4">
                    <input type="text" placeholder="角色名称" className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-sm font-bold text-white outline-none" />
                    <button className="w-full py-5 bg-cyan-500 text-black font-[1000] uppercase tracking-widest text-[11px] rounded-full shadow-2xl shadow-cyan-900/40">保存并应用</button>
                </div>
            </div>
        </div>
      )}

      {/* Connection & Remote Modals Style Synced with App */}
      {showConnectionModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setShowConnectionModal(false)}>
              <div className="bg-[#1A1A1A] w-full max-w-sm rounded-[2.5rem] border border-white/10 p-8 relative shadow-2xl" onClick={e => e.stopPropagation()}>
                  <div className="text-center mb-8"><Wifi className="w-10 h-10 text-cyan-400 mx-auto mb-4" /><h3 className="text-xl font-black text-white uppercase">连接方式</h3></div>
                  <div className="space-y-3">
                      <button onClick={() => { setConnectionMode('wifi'); setShowConnectionModal(false); }} className={`w-full p-5 rounded-2xl border flex items-center justify-between ${connectionMode === 'wifi' ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-white/5 border-white/5 text-slate-500'}`}>
                          <div className="text-left font-bold text-sm">Wi-Fi 网络模式</div>
                          {connectionMode === 'wifi' && <CheckCircle className="w-5 h-5" />}
                      </button>
                      <button onClick={() => { setConnectionMode('ap'); setShowConnectionModal(false); }} className={`w-full p-5 rounded-2xl border flex items-center justify-between ${connectionMode === 'ap' ? 'bg-purple-500/10 border-purple-500 text-purple-400' : 'bg-white/5 border-white/5 text-slate-500'}`}>
                          <div className="text-left font-bold text-sm">AP 热点直连</div>
                          {connectionMode === 'ap' && <CheckCircle className="w-5 h-5" />}
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default Profile;