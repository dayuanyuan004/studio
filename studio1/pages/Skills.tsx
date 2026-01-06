import React from 'react';
import { Zap, Search, Hand, Layers, Sparkles, LayoutGrid, Cpu, Check } from 'lucide-react';

interface SkillsProps {
    onNavigate: (page: string) => void;
}

const Skills: React.FC<SkillsProps> = ({ onNavigate }) => {
    const installedSkills = [
        { id: '1', name: '抓取水瓶', desc: '识别并稳定抓取标准矿泉水瓶', icon: Hand, active: true },
        { id: '2', name: '分类水果', desc: '智能识别水果种类并归类放置', icon: LayoutGrid, active: true },
        { id: '3', name: '堆叠积木', desc: '精细力控实现多层积木堆叠', icon: Layers, active: false },
        { id: '4', name: '擦拭桌子', desc: '自主规划路径完成桌面清洁', icon: Sparkles, active: false },
    ];

    return (
        <div className="flex-1 h-full bg-[#0C0C0C] text-white overflow-hidden flex flex-col">
            <header className="px-5 pt-8 pb-3 flex justify-between items-center bg-[#0C0C0C] sticky top-0 z-20 border-b border-white/5">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-purple-900/20">
                        <Zap className="w-5 h-5 fill-current" />
                    </div>
                    <h1 className="text-xl font-black tracking-tighter uppercase italic">
                        SKILLS<span className="text-purple-500">.</span>
                    </h1>
                </div>
                <button className="p-2 bg-white/5 rounded-full border border-white/10 text-slate-400 hover:text-white transition-all">
                    <Search className="w-5 h-5" />
                </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5 pb-32">
                <div className="mb-6">
                    <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4 flex items-center">
                        <Cpu className="w-3 h-3 mr-1.5" /> 已安装能力
                    </h2>
                    <div className="grid grid-cols-1 gap-3">
                        {installedSkills.map(skill => (
                            <div key={skill.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between group active:scale-[0.99] transition-all hover:bg-white/10">
                                <div className="flex items-center space-x-4">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${skill.active ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-slate-500'}`}>
                                        <skill.icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-sm text-slate-200">{skill.name}</h3>
                                        <p className="text-[10px] text-slate-500 font-bold mt-0.5">{skill.desc}</p>
                                    </div>
                                </div>
                                <div className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center ${skill.active ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-slate-800 text-slate-500 border border-slate-700'}`}>
                                    {skill.active ? (
                                        <>
                                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></div>
                                            Running
                                        </>
                                    ) : (
                                        'Stopped'
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-purple-500/20 text-center">
                     <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                         <Zap className="w-8 h-8 text-purple-400 opacity-50" />
                     </div>
                     <h3 className="text-lg font-black text-white uppercase tracking-tight mb-2">探索更多能力</h3>
                     <p className="text-[10px] text-slate-400 font-bold px-8 leading-relaxed mb-6">
                         访问技能训练中心，部署更多 AI 驱动的机器人应用，拓展无限可能。
                     </p>
                     <button className="px-6 py-3 rounded-full bg-white text-black text-[10px] font-black uppercase tracking-widest shadow-xl">
                         前往训练中心
                     </button>
                </div>
            </div>
        </div>
    );
};

export default Skills;