
import React, { useState, useEffect, useRef } from 'react';
import { Wifi, Battery, ChevronLeft, RotateCw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Hand, Heart, User, Activity, StopCircle, Zap, MessageSquare, Signal, ChevronDown, Lock, Play, WifiOff, AlertTriangle, Check } from 'lucide-react';
import { Device, DeploymentStatus } from '../types';

interface RemoteProps {
    onNavigate: (page: string) => void;
    onBack?: () => void;
    devices?: Device[];
    deviceDeployments?: Record<string, DeploymentStatus>;
    onStopTask?: (deviceId: string) => void;
}

const DPad = ({ label, className = "", disabled = false }: { label?: string, className?: string, disabled?: boolean }) => (
    <div className={`w-32 h-32 relative flex items-center justify-center ${className} ${disabled ? 'opacity-30' : ''}`}>
        <div className="absolute inset-0 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm"></div>
        {/* Up */}
        <button disabled={disabled} className="absolute top-2 left-1/2 -translate-x-1/2 p-3 active:scale-90 transition-transform text-white/40 hover:text-cyan-400 active:text-cyan-400 disabled:pointer-events-none">
            <ArrowUp className="w-6 h-6 fill-current" />
        </button>
        {/* Down */}
        <button disabled={disabled} className="absolute bottom-2 left-1/2 -translate-x-1/2 p-3 active:scale-90 transition-transform text-white/40 hover:text-cyan-400 active:text-cyan-400 disabled:pointer-events-none">
            <ArrowDown className="w-6 h-6 fill-current" />
        </button>
        {/* Left */}
        <button disabled={disabled} className="absolute left-2 top-1/2 -translate-y-1/2 p-3 active:scale-90 transition-transform text-white/40 hover:text-cyan-400 active:text-cyan-400 disabled:pointer-events-none">
            <ArrowLeft className="w-6 h-6 fill-current" />
        </button>
        {/* Right */}
        <button disabled={disabled} className="absolute right-2 top-1/2 -translate-y-1/2 p-3 active:scale-90 transition-transform text-white/40 hover:text-cyan-400 active:text-cyan-400 disabled:pointer-events-none">
            <ArrowRight className="w-6 h-6 fill-current" />
        </button>
        
        {/* Center Stick Visual */}
        <div className="w-12 h-12 bg-white/10 rounded-full border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.05)] flex items-center justify-center backdrop-blur-md">
            {label && <span className="text-[10px] font-black text-white/30 uppercase">{label}</span>}
        </div>
    </div>
);

interface ActionBtnProps {
    label: string;
    icon: any;
    id: string;
    isActive: boolean;
    onTrigger: (id: string) => void;
    disabled?: boolean;
}

const ActionBtn: React.FC<ActionBtnProps> = ({ label, icon: Icon, id, isActive, onTrigger, disabled = false }) => (
    <button 
        onClick={() => onTrigger(id)}
        disabled={disabled}
        className={`flex flex-col items-center justify-center bg-black/40 backdrop-blur-md border border-white/10 rounded-xl w-full h-14 transition-all active:scale-90 
        ${isActive ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]' : 'text-slate-300 hover:bg-white/10'}
        ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
    >
        <Icon className="w-5 h-5 mb-0.5" strokeWidth={1.5} />
        <span className="text-[9px] font-bold transform scale-90 uppercase">{label}</span>
    </button>
);

const Remote: React.FC<RemoteProps> = ({ onNavigate, onBack, devices = [], deviceDeployments = {}, onStopTask }) => {
    const [activeAction, setActiveAction] = useState<string | null>(null);
    const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
    const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState(false);
    const [showTakeoverConfirm, setShowTakeoverConfirm] = useState(false);
    
    // Emergency Stop State - Set for 2 seconds (2000ms)
    const [stopProgress, setStopProgress] = useState(0);
    const stopTimerRef = useRef<number | null>(null);
    const [stopToast, setStopToast] = useState(false);

    const onlineDevices = devices.filter(d => d.status === '在线');

    useEffect(() => {
        if (onlineDevices.length > 0) {
            const isCurrentValid = onlineDevices.some(d => d.id === selectedDeviceId);
            if (!selectedDeviceId || !isCurrentValid) {
                setSelectedDeviceId(onlineDevices[0].id);
            }
        } else {
            setSelectedDeviceId('');
        }
    }, [devices]);

    const currentDevice = onlineDevices.find(d => d.id === selectedDeviceId);
    const currentDeployment = selectedDeviceId ? deviceDeployments[selectedDeviceId] : null;
    const isBusy = !!currentDeployment || !currentDevice;

    const triggerAction = (actionName: string) => {
        if (!currentDevice || isBusy) return;
        setActiveAction(actionName);
        setTimeout(() => setActiveAction(null), 600);
    };

    const startStopTimer = () => {
        if (!currentDevice) return;
        setStopProgress(0);
        stopTimerRef.current = window.setInterval(() => {
            setStopProgress(prev => {
                if (prev >= 100) {
                    triggerStop();
                    return 100;
                }
                return prev + 1.5; // Controls the 2-second speed (~66 ticks of 30ms)
            });
        }, 30);
    };

    const endStopTimer = () => {
        if (stopTimerRef.current) {
            clearInterval(stopTimerRef.current);
            stopTimerRef.current = null;
        }
        setStopProgress(0);
    };

    const triggerStop = () => {
        if (stopTimerRef.current) {
            clearInterval(stopTimerRef.current);
            stopTimerRef.current = null;
        }
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
        setStopToast(true);
        setTimeout(() => setStopToast(false), 3000);

        if (currentDeployment && onStopTask && selectedDeviceId) {
            onStopTask(selectedDeviceId);
        }
    };

    const allActions = [
        { id: 'jump', label: '跳跃', icon: ArrowUp },
        { id: 'bow', label: '鞠躬', icon: User },
        { id: 'hello', label: '招呼', icon: Hand },
        { id: 'pat', label: '拍肩', icon: Hand },
        { id: 'shake', label: '握手', icon: Activity },
        { id: 'heart', label: '比心', icon: Heart },
    ];

    return (
        <div className="flex-1 h-full bg-[#050505] text-white overflow-hidden relative flex flex-col select-none">
            {/* Background FPV Feed */}
            <div className="absolute inset-0 z-0 opacity-40 bg-slate-900">
                {!currentDevice && (
                    <div className="flex flex-col items-center justify-center h-full">
                        <WifiOff className="w-16 h-16 text-slate-700 mb-4" />
                        <h1 className="text-xl font-black text-slate-700 uppercase tracking-widest">无信号</h1>
                    </div>
                )}
            </div>

            {/* TOP HEADER */}
            <div className="relative flex items-center justify-between p-5 pt-8 bg-gradient-to-b from-black/80 to-transparent z-50">
                <button onClick={() => onBack ? onBack() : onNavigate('dashboard')} className="w-10 h-10 bg-white/10 backdrop-blur rounded-full flex items-center justify-center border border-white/10 active:scale-90">
                    <ChevronLeft className="w-6 h-6" />
                </button>

                <div className="relative">
                    <button 
                        onClick={() => onlineDevices.length > 0 && setIsDeviceMenuOpen(!isDeviceMenuOpen)}
                        className="flex items-center space-x-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-full pl-4 pr-3 py-2"
                    >
                        <div className={`w-1.5 h-1.5 rounded-full ${currentDevice ? (currentDeployment ? 'bg-cyan-400 animate-pulse' : 'bg-green-500 shadow-[0_0_8px_#22c55e]') : 'bg-red-500'}`}></div>
                        <span className="text-[10px] font-black uppercase text-white tracking-widest truncate max-w-[100px]">
                            {currentDevice?.name || '无在线设备'}
                        </span>
                        {onlineDevices.length > 0 && <ChevronDown className="w-3 h-3 text-slate-400" />}
                    </button>
                    {isDeviceMenuOpen && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-[#1A1A1A] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                            {onlineDevices.map(d => (
                                <button key={d.id} onClick={() => { setSelectedDeviceId(d.id); setIsDeviceMenuOpen(false); }} className="w-full text-left px-4 py-3 hover:bg-white/5 border-b border-white/5 last:border-0 flex items-center justify-between">
                                    <span className="text-[10px] font-bold text-slate-300">{d.name}</span>
                                    {d.id === selectedDeviceId && <Check className="w-3 h-3 text-cyan-500" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="flex items-center bg-black/40 backdrop-blur-md border border-white/10 rounded-full px-3 py-2 space-x-3">
                    <Battery className={`w-3 h-3 ${!currentDevice ? 'text-slate-500' : 'text-green-400'}`} />
                    <span className={`text-[9px] font-mono font-bold ${!currentDevice ? 'text-slate-500' : 'text-green-400'}`}>{currentDevice?.battery || 0}%</span>
                </div>
            </div>

            {/* MAIN INTERFACE AREA */}
            <div className="flex-1 flex flex-col justify-end relative z-30">
                {/* Emergency Stop - Reduced size, moved to upper middle right */}
                <div className="absolute top-28 right-5 z-50">
                    <button 
                        onMouseDown={startStopTimer}
                        onMouseUp={endStopTimer}
                        onMouseLeave={endStopTimer}
                        onTouchStart={(e) => { e.preventDefault(); startStopTimer(); }}
                        onTouchEnd={endStopTimer}
                        className={`w-14 h-14 rounded-2xl backdrop-blur-md border-2 shadow-2xl flex flex-col items-center justify-center transition-all overflow-hidden relative
                        ${!currentDevice ? 'opacity-30 grayscale cursor-not-allowed bg-red-950 border-red-900' : 'bg-red-600/80 border-red-400 active:scale-95'}`}
                    >
                        <div className="absolute bottom-0 left-0 right-0 bg-red-500 transition-all duration-75" style={{ height: `${stopProgress}%` }}></div>
                        <div className="relative z-10 flex flex-col items-center">
                            <StopCircle className="w-5 h-5 text-white mb-0.5" />
                            <span className="text-[7px] font-black text-white uppercase tracking-tighter">长按急停</span>
                        </div>
                    </button>
                </div>

                {/* Toast for emergency stop feedback */}
                {stopToast && (
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 z-50 animate-in zoom-in duration-200">
                        <div className="bg-red-600 text-white px-6 py-3 rounded-full shadow-2xl flex items-center space-x-2">
                            <AlertTriangle className="w-4 h-4" />
                            <span className="text-xs font-black uppercase">任务已紧急终止</span>
                        </div>
                    </div>
                )}

                {/* Task Status Banner */}
                {currentDeployment && (
                    <div className="absolute top-28 left-5 z-50 animate-in slide-in-from-left duration-300">
                        <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border-l-2 border-cyan-500 flex flex-col shadow-lg">
                            <span className="text-[8px] font-bold text-slate-400 uppercase">当前运行</span>
                            <span className="text-[10px] font-black text-white uppercase truncate max-w-[120px]">{currentDeployment.title}</span>
                        </div>
                    </div>
                )}

                {/* CONTROLS LAYER */}
                <div className="relative pb-10 px-4">
                    {/* LOCK OVERLAY */}
                    {isBusy && (
                        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] rounded-t-[3rem] border-t border-white/10" onClick={() => currentDevice && setShowTakeoverConfirm(true)}>
                            <Lock className="w-6 h-6 text-white/50 mb-2" />
                            <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">控制已锁定</span>
                            {currentDevice && <span className="text-[8px] font-bold text-cyan-400 mt-2 border border-cyan-500/30 px-2 py-1 rounded">点击申请接管</span>}
                        </div>
                    )}

                    <div className={`flex flex-col space-y-8 transition-all ${isBusy ? 'opacity-20' : 'opacity-100'}`}>
                        {/* 1. ACTION SHORTCUTS - PLACED ABOVE DPADS */}
                        <div className="grid grid-cols-6 gap-2">
                            {allActions.map(action => (
                                <ActionBtn 
                                    key={action.id}
                                    {...action} 
                                    isActive={activeAction === action.id} 
                                    onTrigger={triggerAction} 
                                    disabled={isBusy} 
                                />
                            ))}
                        </div>

                        {/* 2. MAIN JOYSTICKS */}
                        <div className="flex justify-between items-center px-4">
                            <DPad label="LOOK" disabled={isBusy} />
                            <DPad label="MOVE" disabled={isBusy} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Takeover Confirmation */}
            {showTakeoverConfirm && (
                <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in">
                    <div className="bg-[#1A1A1A] border border-white/10 w-full max-w-xs rounded-[2.5rem] p-8 text-center shadow-2xl">
                        <Zap className="w-10 h-10 text-cyan-500 mx-auto mb-4" />
                        <h3 className="text-lg font-black text-white mb-2 uppercase">申请接管控制?</h3>
                        <p className="text-[10px] text-slate-500 mb-8 uppercase leading-relaxed">接管将中断 "{currentDeployment?.title}"<br/>任务并进入手动操控模式。</p>
                        <div className="flex gap-4">
                            <button onClick={() => setShowTakeoverConfirm(false)} className="flex-1 py-4 bg-white/5 rounded-full text-slate-500 font-black uppercase text-[10px]">取消</button>
                            <button onClick={() => { if(onStopTask && selectedDeviceId) onStopTask(selectedDeviceId); setShowTakeoverConfirm(false); }} className="flex-1 py-4 bg-cyan-500 rounded-full text-black font-black uppercase text-[10px]">确认接管</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Remote;
