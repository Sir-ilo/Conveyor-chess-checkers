import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Users, 
  Swords, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Plus, 
  ChevronRight, 
  Star,
  Shield,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  User as UserIcon,
  Search,
  Home,
  ChevronDown,
  ChevronUp,
  History,
  Flame,
  Lock,
  Unlock,
  DoorOpen,
  DoorClosed,
  Key,
  Crown,
  Bell,
  MapPin,
  Heart,
  Edit,
  Trash2,
  AlertTriangle,
  User,
  Camera
} from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { collection, query, orderBy, onSnapshot, doc, getDoc, setDoc, addDoc, updateDoc, deleteDoc, where, limit, Timestamp, increment, writeBatch } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Team, Challenge, MatchHistory } from './types';
import { useRef } from 'react';

const COURT_NAMES = [
  "BYD Build Your Dream",
  "AutAtlantis Ciprotur",
  "Tecnovia Ambiente",
  "Crédito Agrícola",
  "ERA IMOBILIÁRIA PDL",
  "MEO Empresas",
  "Kilojoule",
  "SV Azores - Handcrafted Jewellry",
  "Pauleta Padel Court",
  "Senhora da Rosa",
  "Terceira",
  "São jorge",
  "Pico",
  "Faial",
  "Outro"
];

const isValidPadelScore = (s1: number, s2: number) => {
  if (isNaN(s1) || isNaN(s2)) return false;
  // Standard set win: 6-0 to 6-4
  if ((s1 === 6 && s2 <= 4) || (s2 === 6 && s1 <= 4)) return true;
  // 7-5 win
  if ((s1 === 7 && s2 === 5) || (s2 === 7 && s1 === 5)) return true;
  // Tie-break win: 7-6
  if ((s1 === 7 && s2 === 6) || (s2 === 7 && s1 === 6)) return true;
  return false;
};

const getTeamCategory = (position: number): string => {
  if (position <= 10) return 'M1';
  if (position <= 20) return 'M2';
  if (position <= 30) return 'M3';
  if (position <= 40) return 'M4';
  return 'M5';
};

const getTeamLevel = (position: number): number => {
  return Math.ceil(position / 10);
};

// --- Components ---

const SafeImage = ({ src, alt, className, fallback }: { src: string | null | undefined, alt: string, className?: string, fallback: React.ReactNode }) => {
  const [error, setError] = useState(false);
  if (error || !src) return <>{fallback}</>;
  return (
    <img 
      src={src} 
      alt={alt} 
      className={className} 
      referrerPolicy="no-referrer"
      onError={() => setError(true)}
    />
  );
};

const Navbar = ({ activeTab, setActiveTab, onLogoClick }: { activeTab: string, setActiveTab: (t: string) => void, onLogoClick?: () => void }) => {
  const { logout, profile } = useAuth();
  const isAdmin = profile?.role === 'admin' || auth.currentUser?.email === 'cirilomcaraujo@gmail.com';

  const tabs = [
    { id: 'home', label: 'Início', icon: Home },
    { id: 'ranking', label: 'Ranking', icon: Trophy },
    { id: 'challenges', label: 'Desafios', icon: Swords },
    { id: 'team', label: 'Equipa', icon: Users },
  ];

  if (isAdmin) {
    tabs.push({ id: 'admin', label: 'Admin', icon: Settings });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 lg:top-0 lg:bottom-auto glass border-t lg:border-t-0 lg:border-b border-zinc-800 z-50 px-4 py-2 lg:py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="hidden lg:flex items-center gap-3">
          <button 
            onClick={onLogoClick}
            className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center shadow-2xl border border-zinc-800 overflow-hidden p-2 transition-transform active:scale-95"
          >
            <SafeImage 
              src="/logo.png" 
              alt="Champions League" 
              className="w-full h-full object-contain"
              fallback={<div className="text-emerald-600 font-black text-xs">CL</div>}
            />
          </button>
          <div className="flex flex-col leading-none">
            <span className="font-display font-black text-xl tracking-tighter text-white">Champions League</span>
            <span className="font-display font-bold text-[10px] tracking-[0.2em] text-emerald-400 uppercase">Creative Studio</span>
          </div>
        </div>

        <div className="flex items-center gap-1 lg:gap-4 flex-1 justify-around lg:justify-center">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col lg:flex-row items-center gap-1 lg:gap-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.id 
                  ? 'text-emerald-400 bg-emerald-500/10' 
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <tab.icon size={20} />
              <span className="text-[10px] lg:text-sm font-semibold uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-bold text-white">{profile?.displayName || 'Utilizador'}</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">{profile?.role || 'Jogador'}</p>
          </div>
          <button 
            onClick={() => logout()}
            className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

const EasterEgg = ({ onClose }: { onClose: () => void }) => {
  const [isSleeping, setIsSleeping] = useState(false);
  const [zzz, setZzz] = useState<string[]>([]);
  const lastActivity = React.useRef(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = (now - lastActivity.current) / 1000;

      if (diff >= 7) {
        onClose();
      } else if (diff >= 3) {
        setIsSleeping(true);
        if (Math.random() > 0.7) {
          setZzz(prev => [...prev.slice(-10), 'Zzzzz']);
        }
      } else {
        setIsSleeping(false);
        setZzz([]);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [onClose]);

  const handleInteraction = () => {
    lastActivity.current = Date.now();
    setIsSleeping(false);
    setZzz([]);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={handleInteraction}
      className="fixed inset-0 z-[200] bg-zinc-950 flex flex-col items-center justify-center cursor-none"
    >
      <div className="relative">
        <motion.div
          animate={isSleeping ? { scale: [1, 1.05, 1], rotate: [0, -1, 1, 0] } : {}}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-64 h-64"
        >
          <SafeImage 
            src="/dragao_verde.png" 
            alt="Dragon Logo" 
            className="w-full h-full object-contain"
            fallback={<div className="text-emerald-500 font-black text-6xl">DRAGÃO</div>}
          />
        </motion.div>
        
        <AnimatePresence>
          {zzz.map((text, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 0, x: 0, scale: 0.5 }}
              animate={{ opacity: 1, y: -100 - (i * 20), x: 50 + (Math.sin(i) * 30), scale: 1.5 }}
              exit={{ opacity: 0 }}
              className="absolute top-0 right-0 text-emerald-400 font-black text-2xl pointer-events-none"
            >
              {text}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-12 text-center">
        <h2 className="text-4xl font-display font-black text-white tracking-tighter">Sir ILO</h2>
        <p className="text-emerald-500 font-display font-bold tracking-[0.3em] uppercase text-sm mt-2">CREATIVE STUDIO</p>
      </div>

      {isSleeping && (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute bottom-12 text-zinc-700 text-[10px] uppercase tracking-[0.5em]"
        >
          O Dragão está a dormir... não o acordes.
        </motion.p>
      )}
    </motion.div>
  );
};

const HomeView = ({ setActiveTab }: { setActiveTab: (t: string) => void }) => {
  const [topTeams, setTopTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [challenges, setChallenges] = useState<Challenge[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'teams'), orderBy('position', 'asc'), limit(6));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team));
      setTopTeams(data);
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'teams'));

    const qChallenges = query(collection(db, 'challenges'), where('status', 'in', ['pending', 'accepted', 'pending_validation']));
    const unsubscribeChallenges = onSnapshot(qChallenges, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
      setChallenges(data);
    });

    return () => {
      unsubscribe();
      unsubscribeChallenges();
    };
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  if (topTeams.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
        <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center border border-zinc-800">
          <Trophy className="text-zinc-700" size={40} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Nenhuma equipa encontrada</h3>
          <p className="text-zinc-500">Começa por criar equipas no separador Admin.</p>
        </div>
      </div>
    );
  }

  const champion = topTeams[0];
  const others = topTeams.slice(1);

  return (
    <div className="space-y-12 pb-24 lg:pb-0">
      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3">
        <button 
          onClick={() => setActiveTab('ranking')}
          className="glass p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-emerald-500/10 transition-all border-emerald-500/20"
        >
          <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-500">
            <Swords size={20} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Desafiar</span>
        </button>
        <button 
          onClick={() => setActiveTab('challenges')}
          className="glass p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-indigo-500/10 transition-all border-indigo-500/20"
        >
          <div className="w-10 h-10 bg-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
            <Plus size={20} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Resultado</span>
        </button>
        <button 
          onClick={() => setActiveTab('team')}
          className="glass p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-amber-500/10 transition-all border-amber-500/20"
        >
          <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center text-amber-500">
            <Users size={20} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Equipa</span>
        </button>
        <button 
          onClick={() => setShowRules(true)}
          className="glass p-4 rounded-3xl flex flex-col items-center gap-2 hover:bg-zinc-500/10 transition-all border-zinc-500/20"
        >
          <div className="w-10 h-10 bg-zinc-500/20 rounded-xl flex items-center justify-center text-zinc-400">
            <Clock size={20} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Regras</span>
        </button>
      </div>

      <div className="relative h-px bg-zinc-900">
        <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-zinc-950 px-4 text-[10px] font-black text-zinc-700 uppercase tracking-[0.3em] whitespace-nowrap">
          Ações Rápidas
        </span>
      </div>

      {/* Hero Section - Champion */}
      {champion && (
        <div className="relative">
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
            <div className="bg-amber-500 text-black px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl flex items-center gap-2">
              <Crown size={12} fill="currentColor" /> Campeão Atual
            </div>
          </div>
          <TeamCard 
            team={champion} 
            index={0} 
            isExpanded={expandedTeamId === champion.id}
            onToggle={() => setExpandedTeamId(expandedTeamId === champion.id ? null : champion.id)}
            onChallenge={() => {}}
            challenges={challenges}
            teams={topTeams}
            setActiveTab={setActiveTab}
          />
        </div>
      )}

      {/* Top 5 */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xl font-display font-black tracking-tight uppercase">Top 5 Desafiadores</h3>
          <button onClick={() => setActiveTab('ranking')} className="text-emerald-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1">
            Ver Todos <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid gap-4">
          {others.map((team, idx) => (
            <TeamCard 
              key={team.id} 
              team={team} 
              index={idx} 
              isExpanded={expandedTeamId === team.id}
              onToggle={() => setExpandedTeamId(expandedTeamId === team.id ? null : team.id)}
              onChallenge={() => setActiveTab('ranking')}
              challenges={challenges}
              teams={topTeams}
              setActiveTab={setActiveTab}
            />
          ))}
        </div>
      </div>

      {/* Upcoming Challenges */}
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xl font-display font-black tracking-tight uppercase flex items-center gap-2">
            <Calendar size={20} className="text-indigo-500" /> Próximos Desafios
          </h3>
          <button onClick={() => setActiveTab('challenges')} className="text-indigo-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1">
            Ver Todos <ChevronRight size={14} />
          </button>
        </div>
        
        <div className="space-y-3">
          {challenges.filter(c => c.status === 'accepted').length === 0 ? (
            <div className="glass p-8 rounded-[2.5rem] text-center border-dashed border-zinc-800">
              <Calendar className="mx-auto text-zinc-700 mb-3" size={32} />
              <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Sem desafios agendados</p>
            </div>
          ) : (
            challenges
              .filter(c => c.status === 'accepted')
              .sort((a, b) => {
                // Promotion matches first
                if (a.isPromotionMatch && !b.isPromotionMatch) return -1;
                if (!a.isPromotionMatch && b.isPromotionMatch) return 1;
                
                if (!a.matchDate) return 1;
                if (!b.matchDate) return -1;
                return new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime();
              })
              .slice(0, 4)
              .map((challenge) => (
                <motion.div 
                  key={challenge.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`relative group cursor-pointer ${challenge.isPromotionMatch ? 'scale-[1.02] z-10' : ''}`}
                  onClick={() => setActiveTab('challenges')}
                >
                  {challenge.isPromotionMatch && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-amber-500 to-emerald-500 rounded-3xl blur opacity-30 animate-pulse" />
                  )}
                  <div className={`glass p-4 rounded-2xl relative transition-all ${
                    challenge.isPromotionMatch 
                      ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                      : 'border-zinc-800/50 hover:border-indigo-500/30'
                  }`}>
                    {challenge.isPromotionMatch && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-[0.2em] shadow-lg flex items-center gap-1">
                        <Zap size={10} fill="currentColor" /> Confronto de Nível
                      </div>
                    )}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 text-right">
                        <p className="text-sm font-black text-white truncate">{challenge.challengerName}</p>
                      </div>
                      
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <div className="w-8 h-8 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800">
                          <span className="text-[10px] font-black text-zinc-500 italic">VS</span>
                        </div>
                      </div>

                      <div className="flex-1 text-left">
                        <p className="text-sm font-black text-white truncate">{challenge.defenderName}</p>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-zinc-800/50 flex items-center justify-center gap-4">
                      <div className="flex items-center gap-1.5 text-zinc-400">
                        <Calendar size={12} className="text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest">
                          {challenge.matchDate ? new Date(challenge.matchDate).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' }) : 'A definir'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-zinc-400">
                        <Clock size={12} className="text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest">{challenge.matchTime || 'A definir'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-zinc-400">
                        <MapPin size={12} className="text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[80px]">{challenge.matchCourt || 'A definir'}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
          )}
        </div>
      </div>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowRules(false)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl glass rounded-[2.5rem] p-8 max-h-[80vh] overflow-y-auto"
            >
              <h2 className="text-3xl font-display font-black text-white mb-6 tracking-tighter">REGRAS DA LIGA</h2>
              
              <div className="space-y-6 text-zinc-400 text-sm leading-relaxed">
                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">1. O Ranking e a Escada</h3>
                  <p>A posição na escada é o que define o teu estatuto. Os pontos acumulados servem para premiar o desempenho no final da época, mas não refletem a tua posição atual no ranking.</p>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">2. Desafios</h3>
                  <p>Podes desafiar qualquer equipa até 3 posições acima de ti. Para desafiar além disso, precisas de usar o trunfo "Salto de Fé".</p>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">3. Portões, Guardiões e Chaves</h3>
                  <p>Para subir de categoria (ex: M5 para M4), tens de derrotar o "Guardião de Nível" - a equipa que ocupa a última posição da categoria acima. Se fores o Guardião e defenderes a tua posição com sucesso, ganhas uma <strong className="text-white">Chave de Subida</strong>.</p>
                  <p className="mt-2">A Chave permite abrir o portão para desafiar o último lugar do nível superior. Se não for usada em 7 dias, a chave desaparece. Enquanto o portão estiver aberto, ambas as equipas entram em "Confronto de Nível" e não podem ser desafiadas por outros.</p>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">4. Inatividade</h3>
                  <p>15 dias de inatividade resultam na descida automática para o último lugar do teu nível e perda de 15 pontos.</p>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">5. Trunfos</h3>
                  <ul className="list-disc pl-4 space-y-2">
                    <li><strong className="text-white">Desforra:</strong> Permite desafiar imediatamente a equipa que te derrotou.</li>
                    <li><strong className="text-white">Proteção:</strong> Impede que sejas desafiado durante 48h.</li>
                    <li><strong className="text-white">Salto de Fé:</strong> Permite desafiar qualquer equipa do teu nível, independentemente da posição.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">6. Substitutos e Pontuação</h3>
                  <p>Uma equipa pode jogar com um jogador substituto se necessário. No entanto, <strong className="text-white">vitórias com substituto garantem apenas 5 pontos</strong> (em vez dos habituais 10).</p>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">7. Entrada Tardia na Liga</h3>
                  <p>Qualquer equipa pode juntar-se à corrida a qualquer momento. Se não entrarem pelo Torneio de Abertura, a equipa entrará na <strong className="text-white">última posição do nível abaixo ao seu nível real</strong> (ex: uma equipa M2 entrará no fim do nível M3).</p>
                </section>

                <section>
                  <h3 className="text-emerald-400 font-black uppercase tracking-widest text-xs mb-2">8. Capitão de Equipa</h3>
                  <p>O utilizador que regista a equipa é designado como Capitão, sendo o responsável pela gestão da equipa e submissão de resultados.</p>
                </section>

                <div className="pt-8 border-t border-zinc-800 flex flex-col gap-4">
                  <button 
                    onClick={() => {
                      setShowRules(false);
                      toast.success('Obrigado pela tua sugestão! Vamos analisar.');
                    }}
                    className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
                  >
                    <Star size={18} className="text-amber-400" /> Dar Sugestões
                  </button>
                  <button 
                    onClick={() => setShowRules(false)}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const PentagonProgress = ({ streak, category }: { streak: number, category: string }) => {
  const activeSides = streak % 5;
  const isM1 = category === 'M1';
  
  return (
    <div className="relative w-16 h-16 flex items-center justify-center">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
        <polygon 
          points="50,5 95,38 78,90 22,90 5,38" 
          className="fill-zinc-900 stroke-zinc-800 stroke-[4]"
        />
        {[
          "50,5 95,38", "95,38 78,90", "78,90 22,90", "22,90 5,38", "5,38 50,5"
        ].map((points, i) => (
          <polyline
            key={i}
            points={points}
            fill="none"
            stroke={i < activeSides ? "#ef4444" : "transparent"}
            strokeWidth="8"
            strokeLinecap="round"
            className="transition-all duration-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]"
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center -mt-1">
        <Flame size={22} className={streak > 0 ? "text-red-500" : "text-zinc-700"} />
        <span className={`text-xl font-black ${isM1 ? "text-black" : "text-white"} leading-none`}>{streak}</span>
      </div>
      <div className="absolute -top-1 left-1/2 -translate-x-1/2">
        <Zap size={10} className={streak > 0 && streak % 5 === 0 ? "text-amber-500 animate-pulse" : "text-zinc-800"} />
      </div>
    </div>
  );
};

const PredictionStreak = ({ streak }: { streak: number }) => {
  const icons = Array.from({ length: 10 });
  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2 scrollbar-hide">
      {icons.map((_, i) => (
        <div 
          key={i} 
          className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 transition-all ${
            i < streak 
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 rotate-3' 
              : 'bg-zinc-800 text-zinc-700'
          }`}
        >
          <CheckCircle2 size={14} />
        </div>
      ))}
      <span className="mx-2 text-zinc-500 font-black shrink-0">=</span>
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center border-2 shrink-0 transition-all ${
        streak >= 10 ? 'border-orange-500 bg-orange-500/10 text-orange-500' : 'border-zinc-800 bg-zinc-900 text-zinc-800'
      }`}>
        <Zap size={16} />
      </div>
    </div>
  );
};

const TrumpBreakdown = ({ breakdown, total }: { breakdown?: Team['trumpsEarnedBreakdown'], total: number }) => {
  if (!breakdown) return null;
  return (
    <div className="flex flex-wrap gap-4 items-center">
      <div className="flex items-center gap-2 bg-zinc-800/50 px-3 py-1.5 rounded-full border border-zinc-700/30">
        <span className="text-white font-black text-xs">{total}</span>
        <span className="text-[8px] text-zinc-500 uppercase font-black tracking-widest">Trunfos Conquistados</span>
      </div>
      <div className="flex gap-3">
        <div className="flex items-center gap-1.5">
          <Flame size={12} className="text-red-500" />
          <span className="text-[10px] text-zinc-400 font-bold">{breakdown.winStreak} Streak</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar size={12} className="text-indigo-400" />
          <span className="text-[10px] text-zinc-400 font-bold">{breakdown.monthlyGames} Mensais</span>
        </div>
        <div className="flex items-center gap-1.5">
          <CheckCircle2 size={12} className="text-emerald-400" />
          <span className="text-[10px] text-zinc-400 font-bold">{breakdown.predictions} Palpites</span>
        </div>
      </div>
    </div>
  );
};

const TeamCard = ({ team, index, isExpanded, onToggle, onChallenge, onOpenGate, challenges = [], teams = [], setActiveTab }: { team: Team, index: number, isExpanded: boolean, onToggle: () => void, onChallenge: (t: Team) => void, onOpenGate?: (t: Team) => void, challenges?: Challenge[], teams?: Team[], setActiveTab?: (t: string) => void }) => {
  const { profile } = useAuth();
  const myTeamId = profile?.teamId;
  const isMyTeam = team.id === myTeamId;

  const getTierStyle = (cat: string) => {
    switch (cat) {
      case 'M1': return 'ring-4 ring-amber-400 bg-gradient-to-br from-amber-300 via-amber-500 to-amber-600 text-black';
      case 'M2': return 'ring-2 ring-red-500/50';
      case 'M3': return 'ring-2 ring-orange-500/50';
      case 'M4': return 'ring-2 ring-yellow-500/50';
      case 'M5': return 'ring-2 ring-emerald-500/50';
      default: return '';
    }
  };

  const getCategoryColor = (cat: string) => {
    if (cat === 'M1') return 'from-amber-400 to-orange-500';
    switch (cat) {
      case 'M2': return 'from-red-500 to-red-700';
      case 'M3': return 'from-orange-400 to-orange-700';
      case 'M4': return 'from-yellow-400 to-yellow-600';
      case 'M5': return 'from-emerald-400 to-emerald-600';
      default: return 'from-zinc-700 to-zinc-900';
    }
  };

  // Guardian logic: first position of M3, M4, M5
  const isGuardian = (team.category === 'M3' || team.category === 'M4' || team.category === 'M5') && 
                     teams.filter(t => t.category === team.category).sort((a, b) => a.position - b.position)[0]?.id === team.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      layout
      className={`glass glass-hover rounded-[2rem] overflow-hidden transition-all ${getTierStyle(team.category)} ${
        isExpanded ? 'ring-offset-4 ring-offset-zinc-950 ring-2 ring-emerald-500/30' : ''
      } ${isGuardian ? 'shadow-[0_0_20px_rgba(245,158,11,0.3)]' : ''}`}
    >
      <div 
        onClick={onToggle}
        className="p-4 flex items-center gap-4 cursor-pointer relative"
      >
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${getCategoryColor(team.category)} flex items-center justify-center ${team.category === 'M1' ? 'text-black' : 'text-white'} font-black text-xl shadow-lg shrink-0`}>
          {team.position}
        </div>

        <div className={`w-10 h-10 lg:w-12 lg:h-12 rounded-full border-2 border-zinc-800 overflow-hidden bg-zinc-900 shrink-0 transition-all`}>
          <SafeImage 
            src={team.photoUrl || ''} 
            alt={team.name} 
            className="w-full h-full object-cover"
            fallback={<Users size={20} className="m-auto text-zinc-700" />}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={`font-bold text-lg ${team.category === 'M1' ? 'text-black' : 'text-white'} truncate`}>{team.name}</h3>
            <span className={`text-[10px] font-black ${team.category === 'M1' ? 'bg-black/20 text-black' : 'bg-zinc-800 text-zinc-400'} px-2 py-0.5 rounded-full uppercase tracking-widest shrink-0`}>
              {team.category}
            </span>
            {team.initialCategory && (
              <span className={`text-[8px] font-bold ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-600'} uppercase tracking-widest shrink-0`}>
                Tag: {team.initialCategory}
              </span>
            )}
            {/* Trumps to the right of the name */}
            <div className="flex items-center gap-1.5 ml-1 shrink-0">
              <Zap size={14} className={team.revengeTrumps > 0 ? "text-orange-500" : "text-zinc-800/50"} />
              <Shield size={14} className={isTeamShielded(team, teams) ? "text-indigo-500 animate-pulse" : team.shieldTrumps > 0 ? "text-indigo-500/40" : "text-zinc-800/50"} />
              <Star size={14} className={team.leapOfFaithTrumps > 0 ? "text-emerald-500" : "text-zinc-800/50"} />
            </div>
            {isGuardian && (
              <span className="text-[8px] font-black bg-amber-500 text-black px-2 py-0.5 rounded-full uppercase tracking-widest shrink-0 flex items-center gap-1">
                <Shield size={8} /> Guardião
              </span>
            )}
          </div>
          <p className={`text-sm ${team.category === 'M1' ? 'text-black/70' : 'text-zinc-500'} truncate`}>{team.player1} & {team.player2}</p>
        </div>

        {/* Underdog Stats */}
        <div className="flex flex-col items-end gap-0.5 shrink-0 px-2 border-r border-zinc-800/50">
          <div className="flex items-center gap-1 text-[10px] font-black text-amber-500/80 uppercase tracking-tighter">
            <Star size={10} /> {team.underdogWins || 0}
          </div>
          <div className="flex items-center gap-1 text-[8px] font-bold text-zinc-500 uppercase tracking-tighter">
            <Users size={10} /> {team.underdogVotedCount || 0}
          </div>
        </div>

        {/* Streak in the middle */}
        <div className={`flex items-center gap-1.5 shrink-0 px-2 ${team.streak > 0 ? (team.category === 'M1' ? 'text-black' : 'text-orange-500') : (team.category === 'M1' ? 'text-black/30' : 'text-zinc-800/50')}`}>
          <Flame size={20} />
          <span className="text-sm font-black">{team.streak || 0}</span>
        </div>

        {/* Key (small) */}
        <div className={`shrink-0 ml-1 ${team.hasKey ? (team.category === 'M1' ? 'text-black' : 'text-emerald-500') : (team.category === 'M1' ? 'text-black/20' : 'text-zinc-800')}`}>
          <Key size={14} />
        </div>

        <div className="flex items-center gap-4">
          {/* Ranking Effect Icon - Moved here to avoid overlapping profile image */}
          {team.lastMatchEffect && (
            <div className="shrink-0">
              {team.lastMatchEffect === 'up' && (
                <div className="bg-emerald-500 text-white p-1 rounded-full shadow-lg shadow-emerald-500/50">
                  <ChevronUp size={12} strokeWidth={4} />
                </div>
              )}
              {team.lastMatchEffect === 'down' && (
                <div className="bg-red-500 text-white p-1 rounded-full shadow-lg shadow-red-500/50">
                  <ChevronDown size={12} strokeWidth={4} />
                </div>
              )}
              {team.lastMatchEffect === 'defended' && (
                <div className="bg-emerald-500 text-white p-1 rounded-full shadow-lg shadow-emerald-500/50" title="Defesa com Sucesso">
                  <Shield size={12} strokeWidth={3} />
                </div>
              )}
              {team.lastMatchEffect === 'failed' && (
                <div className="bg-red-500 text-white p-1 rounded-full shadow-lg shadow-red-500/50" title="Desafio Falhado">
                  <XCircle size={12} strokeWidth={3} />
                </div>
              )}
            </div>
          )}

          <div className="text-right flex items-center gap-3">
            <div>
              <p className={`text-2xl font-display font-black ${team.category === 'M1' ? 'text-black' : 'text-emerald-400'} leading-none`}>{team.points}</p>
              <p className={`text-[10px] ${team.category === 'M1' ? 'text-black/60' : 'text-zinc-500'} uppercase tracking-widest font-bold`}>Pontos</p>
            </div>
          </div>
          {isExpanded ? <ChevronUp className={team.category === 'M1' ? "text-black/60" : "text-zinc-600"} /> : <ChevronDown className={team.category === 'M1' ? "text-black/60" : "text-zinc-600"} />}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-zinc-800/50 bg-zinc-900/30 overflow-hidden"
          >
            <div className={`p-6 space-y-6 ${team.category === 'M1' ? 'bg-amber-500/10' : ''}`}>
              {/* Expanded Header with larger image */}
              <div className="flex items-center gap-6">
                <div className={`w-24 h-24 rounded-3xl border-4 ${team.category === 'M1' ? 'border-black/20' : 'border-zinc-800'} overflow-hidden bg-zinc-900 shadow-2xl shrink-0`}>
                  <SafeImage 
                    src={team.photoUrl || ''} 
                    alt={team.name} 
                    className="w-full h-full object-cover"
                    fallback={<Users size={40} className="m-auto text-zinc-700" />}
                  />
                </div>
                <div className="flex-1">
                  <h4 className={`text-2xl font-display font-black ${team.category === 'M1' ? 'text-black' : 'text-white'} tracking-tight leading-none mb-1`}>{team.name}</h4>
                  <p className={`${team.category === 'M1' ? 'text-black/60' : 'text-zinc-500'} font-medium`}>{team.player1} & {team.player2}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className={`px-3 py-1 ${team.category === 'M1' ? 'bg-black/20 text-black border-black/10' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'} text-[10px] font-black uppercase tracking-widest rounded-full border`}>
                      {team.category}
                    </span>
                    <span className={`px-3 py-1 ${team.category === 'M1' ? 'bg-black/10 text-black/60' : 'bg-zinc-800 text-zinc-400'} text-[10px] font-black uppercase tracking-widest rounded-full`}>
                      Posição {team.position}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                <div className={`${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} p-4 rounded-2xl text-center border`}>
                  <p className={`text-2xl font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>
                    {team.totalGames > 0 ? Math.round((team.wonGames / team.totalGames) * 100) : 0}%
                  </p>
                  <p className={`text-[8px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'} uppercase font-black tracking-widest mt-1`}>Vitórias</p>
                </div>
                <div className={`${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} p-4 rounded-2xl text-center border`}>
                  <p className={`text-2xl font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.totalGames || 0}</p>
                  <p className={`text-[8px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'} uppercase font-black tracking-widest mt-1`}>Jogos</p>
                </div>
                <div className={`${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} p-4 rounded-2xl text-center border`}>
                  <p className={`text-2xl font-black ${team.category === 'M1' ? 'text-black' : 'text-emerald-400'}`}>{team.points}</p>
                  <p className={`text-[8px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'} uppercase font-black tracking-widest mt-1`}>Pontos</p>
                </div>
                <div className={`${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} p-4 rounded-2xl text-center border`}>
                  <p className={`text-2xl font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.highestPosition || team.position}</p>
                  <p className={`text-[8px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'} uppercase font-black tracking-widest mt-1`}>Melhor Posição</p>
                </div>
                <div className={`${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} p-4 rounded-2xl text-center border`}>
                  <p className={`text-2xl font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.lowestPosition || team.position}</p>
                  <p className={`text-[8px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'} uppercase font-black tracking-widest mt-1`}>Pior Posição</p>
                </div>
                <div className={`${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} p-4 rounded-2xl text-center border`}>
                  <div className="flex items-center justify-center gap-2">
                    <Star size={16} className="text-amber-500" />
                    <p className={`text-2xl font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.underdogWins || 0}</p>
                  </div>
                  <p className={`text-[8px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'} uppercase font-black tracking-widest mt-1`}>Underdog Wins</p>
                </div>
              </div>

              {/* Streak Section */}
              <div className="flex justify-center py-4 border-y border-zinc-800/30">
                <div className={`flex flex-col items-center gap-2 p-6 rounded-[2.5rem] ${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/50 border-zinc-700/30'} border min-w-[200px] shadow-xl`}>
                  <PentagonProgress streak={team.streak || 0} category={team.category} />
                  <div className="text-center mt-2">
                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'}`}>Streak de Vitórias</span>
                  </div>
                </div>
              </div>

              {/* Trumps Section */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className={`flex items-center gap-2 px-2 ${team.category === 'M1' ? 'text-black/60' : 'text-zinc-500'}`}>
                    <Zap size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Trunfos Disponíveis</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className={`flex flex-col items-center gap-3 p-5 rounded-3xl ${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/30 border-zinc-700/20'} border transition-all hover:bg-zinc-800/50 shadow-lg`}>
                      <Zap size={32} className={team.revengeTrumps > 0 ? (team.category === 'M1' ? 'text-black' : "text-emerald-500") : (team.category === 'M1' ? 'text-black/20' : "text-zinc-700")} />
                      <div className="text-center">
                        <p className={`text-[8px] font-black uppercase tracking-tighter ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'}`}>Desforras</p>
                        <p className={`text-lg font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.revengeTrumps || 0}</p>
                      </div>
                    </div>
                    <div className={`flex flex-col items-center gap-3 p-5 rounded-3xl ${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/30 border-zinc-700/20'} border transition-all hover:bg-zinc-800/50 shadow-lg ${isTeamShielded(team, teams) ? 'ring-2 ring-indigo-500/50' : ''}`}>
                      <Shield size={32} className={isTeamShielded(team, teams) ? "text-indigo-400 animate-pulse" : team.shieldTrumps > 0 ? (team.category === 'M1' ? 'text-black' : "text-indigo-400/40") : (team.category === 'M1' ? 'text-black/20' : "text-zinc-700")} />
                      <div className="text-center">
                        <p className={`text-[8px] font-black uppercase tracking-tighter ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'}`}>{isTeamShielded(team, teams) ? 'Ativa' : 'Proteção'}</p>
                        <p className={`text-lg font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.shieldTrumps || 0}</p>
                      </div>
                    </div>
                    <div className={`flex flex-col items-center gap-3 p-5 rounded-3xl ${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/30 border-zinc-700/20'} border transition-all hover:bg-zinc-800/50 shadow-lg`}>
                      <Star size={32} className={team.leapOfFaithTrumps > 0 ? (team.category === 'M1' ? 'text-black' : "text-amber-400") : (team.category === 'M1' ? 'text-black/20' : "text-zinc-700")} />
                      <div className="text-center">
                        <p className={`text-[8px] font-black uppercase tracking-tighter ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'}`}>Salto de Fé</p>
                        <p className={`text-lg font-black ${team.category === 'M1' ? 'text-black' : 'text-white'}`}>{team.leapOfFaithTrumps || 0}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Trump Breakdown */}
                <div className={`p-4 rounded-2xl ${team.category === 'M1' ? 'bg-black/5' : 'bg-zinc-800/30'} border border-zinc-800/50`}>
                  <TrumpBreakdown breakdown={team.trumpsEarnedBreakdown} total={(team.trumpsEarnedBreakdown?.winStreak || 0) + (team.trumpsEarnedBreakdown?.monthlyGames || 0) + (team.trumpsEarnedBreakdown?.predictions || 0)} />
                </div>

                {/* Vote Statistics (for current user or team captain) */}
                <div className="space-y-3 pt-2">
                  <div className={`flex items-center justify-between px-2 ${team.category === 'M1' ? 'text-black/60' : 'text-zinc-500'}`}>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Estatísticas de Palpites</span>
                    </div>
                    <span className="text-[10px] font-bold">{team.correctPredictionsCount || 0} Certos</span>
                  </div>
                  <div className={`p-4 rounded-2xl ${team.category === 'M1' ? 'bg-black/5' : 'bg-zinc-800/30'} border border-zinc-800/50`}>
                    <PredictionStreak streak={team.votingStreak || 0} />
                  </div>
                </div>
              </div>

              {/* Match History */}
              <div className="space-y-3">
                <div className={`flex items-center gap-2 ${team.category === 'M1' ? 'text-black/60' : 'text-zinc-400'}`}>
                  <History size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Histórico Recente</span>
                </div>
                {team.matchHistory && team.matchHistory.length > 0 ? (
                  <div className="space-y-2">
                    {team.matchHistory.slice(0, 3).map((match, idx) => (
                      <div key={idx} className={`flex items-center justify-between ${team.category === 'M1' ? 'bg-black/10 border-black/5' : 'bg-zinc-800/30 border-zinc-700/30'} p-2 rounded-xl border`}>
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${match.wasWinner ? (team.category === 'M1' ? 'bg-black' : 'bg-emerald-500') : 'bg-red-500'}`} />
                          <span className={`text-xs font-bold ${team.category === 'M1' ? 'text-black/80' : 'text-zinc-300'}`}>{match.opponentName}</span>
                        </div>
                        <span className={`text-[10px] font-mono ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-500'}`}>{match.result}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`text-[10px] ${team.category === 'M1' ? 'text-black/40' : 'text-zinc-600'} italic`}>Nenhum jogo registado.</p>
                )}
              </div>

              {/* Action */}
              {!isMyTeam && myTeamId && (
                <div className="space-y-3">
                  {/* Check for active challenge with this team */}
                  {(() => {
                    const activeChallenge = challenges.find(c => 
                      (c.challengerId === myTeamId && c.defenderId === team.id) ||
                      (c.defenderId === myTeamId && c.challengerId === team.id)
                    );

                    if (activeChallenge) {
                      if (activeChallenge.status === 'accepted') {
                        return (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveTab?.('challenges');
                            }}
                            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                          >
                            <Trophy size={18} /> Introduzir Resultado
                          </button>
                        );
                      }
                      return (
                        <div className="w-full py-3 bg-zinc-800 text-zinc-500 font-bold rounded-xl text-center text-xs uppercase tracking-widest">
                          Desafio em curso ({activeChallenge.status})
                        </div>
                      );
                    }

                    // Only show challenge button if within range (3 positions above)
                    // Or if it's a special case (like promotion match handled elsewhere)
                    const myTeam = teams.find(t => t.id === myTeamId);
                    const canChallenge = myTeam && (
                      (myTeam.position > team.position && myTeam.position - team.position <= 3) ||
                      (myTeam.revengeTrumps > 0) // Example: allow revenge
                    );

                    if (!canChallenge) return null;

                    return (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          onChallenge(team);
                        }}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-emerald-600/20"
                      >
                        Lançar Desafio
                      </button>
                    );
                  })()}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const RankingView = ({ challenges, teams, loading, setActiveTab, createPromotionChallenge }: { challenges: Challenge[], teams: Team[], loading: boolean, setActiveTab: (t: string) => void, createPromotionChallenge: (t: Team) => Promise<void> }) => {
  const [expandedTeamId, setExpandedTeamId] = useState<string | null>(null);
  const [visibleCategories, setVisibleCategories] = useState<string[]>(['M1', 'M2', 'M3', 'M4', 'M5']);
  const { profile } = useAuth();

  const toggleCategory = (cat: string) => {
    if (cat === 'M1') return;
    setVisibleCategories(prev => 
      prev.includes(cat) 
        ? prev.filter(c => c !== cat) 
        : [...prev, cat]
    );
  };

  const handleChallenge = async (defender: Team) => {
    if (!profile?.teamId) {
      toast.error('Precisas de estar numa equipa para desafiar!');
      return;
    }

    const challenger = teams.find(t => t.id === profile.teamId);
    if (!challenger) return;

    if (isTeamShielded(defender, teams)) {
      toast.error('Esta equipa está protegida pelo Trunfo de Proteção!');
      return;
    }

    // If challenger is shielded, deactivate it
    if (isTeamShielded(challenger, teams)) {
      const remaining = getShieldTimeRemaining(challenger);
      await updateDoc(doc(db, 'teams', challenger.id), {
        shieldActive: false,
        shieldActivatedAt: null,
        shieldTimeRemaining: remaining
      });
      toast.success('Proteção desativada ao lançar desafio!');
    }

    // --- Logic ---
    if (challenger.isLocked || challenger.isBlocked) {
      toast.error('Estás bloqueado! Precisas de resolver o teu desafio atual primeiro.');
      return;
    }

    if (defender.isBlocked) {
      toast.error('Esta equipa está num Confronto de Nível e não pode ser desafiada!');
      return;
    }

    // Check if anyone else has priority
    const teamsWithPriority = teams.filter(t => t.hasPriority && t.id !== challenger.id && t.category === challenger.category);
    if (teamsWithPriority.length > 0 && !challenger.hasPriority) {
      toast.error('Outras equipas têm prioridade de desafio neste momento.');
      return;
    }

    if (defender.position >= challenger.position) {
      toast.error('Só podes desafiar equipas acima de ti!');
      return;
    }

    const diff = challenger.position - defender.position;
    const isSameLevel = challenger.level === defender.level;
    
    // Leap of Faith Logic
    let useLeapOfFaith = false;
    if (diff > 3 || challenger.category !== defender.category) {
      if (isSameLevel && challenger.leapOfFaithTrumps > 0) {
        if (window.confirm('Este desafio está além do limite normal. Queres usar o teu Salto de Fé? (Trunfo de uso único)')) {
          useLeapOfFaith = true;
        } else {
          return;
        }
      } else if (diff > 3) {
        toast.error('Só podes desafiar até 3 posições acima!');
        return;
      }
    }

    // Guardian Logic (Level Jump)
    if (!isSameLevel) {
      const tierAbove = challenger.category === 'M5' ? 'M4' : challenger.category === 'M4' ? 'M3' : challenger.category === 'M3' ? 'M2' : challenger.category === 'M2' ? 'M1' : null;
      if (tierAbove && defender.category === tierAbove) {
        if (!challenger.gatesOpen) {
          toast.error('Os portões estão fechados! Defende a tua posição primeiro.');
          return;
        }
        const lastOfAbove = teams.filter(t => t.category === tierAbove).sort((a, b) => b.position - a.position)[0];
        if (defender.id !== lastOfAbove.id) {
          toast.error(`Como guardião, só podes desafiar o último lugar do tier acima (${lastOfAbove.name})!`);
          return;
        }
      } else {
        toast.error('Não podes desafiar equipas de categorias superiores diretamente (exceto via portões).');
        return;
      }
    }

    try {
      await addDoc(collection(db, 'challenges'), {
        challengerId: challenger.id,
        defenderId: defender.id,
        challengerName: challenger.name,
        defenderName: defender.name,
        status: 'accepted', // Automatically accepted
        createdAt: new Date().toISOString(),
        trunfoUsed: useLeapOfFaith ? 'leap_of_faith' : null
      });

      // Block both teams
      await updateDoc(doc(db, 'teams', challenger.id), { isBlocked: true });
      await updateDoc(doc(db, 'teams', defender.id), { isBlocked: true });

      if (useLeapOfFaith) {
        await updateDoc(doc(db, 'teams', challenger.id), { 
          leapOfFaithTrumps: challenger.leapOfFaithTrumps - 1 
        });
      }

      toast.success('Desafio lançado com sucesso!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'challenges');
    }
  };

  useEffect(() => {
    if (!teams.length) return;

    const checkDefenses = async () => {
      const now = new Date();
      const batch: Promise<any>[] = [];

      teams.forEach(team => {
        if (!team.gatesOpen && team.lastDefendedAt) {
          const lastDefended = new Date(team.lastDefendedAt);
          const diffDays = (now.getTime() - lastDefended.getTime()) / (1000 * 3600 * 24);
          
          if (diffDays >= 7) {
            batch.push(updateDoc(doc(db, 'teams', team.id), { 
              gatesOpen: true,
              lastDefendedAt: now.toISOString()
            }));
          }
        }
      });

      if (batch.length > 0) {
        try {
          await Promise.all(batch);
          toast.success('Alguns portões foram abertos por defesa automática!');
        } catch (error) {
          console.error('Error updating automatic defenses:', error);
        }
      }
    };

    checkDefenses();
  }, [teams]);

  const handleOpenGate = async (team: Team) => {
    if (!team.hasKey) return;
    await createPromotionChallenge(team);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-display font-black tracking-tight">RANKING GERAL</h2>
        <p className="text-zinc-500">Acompanha a subida na pirâmide em tempo real.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['M2', 'M3', 'M4', 'M5'].map(cat => {
          const isActive = visibleCategories.includes(cat);
          const colors = {
            M2: 'bg-red-500',
            M3: 'bg-orange-500',
            M4: 'bg-yellow-500',
            M5: 'bg-emerald-500'
          };
          return (
            <button
              key={cat}
              onClick={() => toggleCategory(cat)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                isActive 
                  ? `${colors[cat as keyof typeof colors]} text-black shadow-lg` 
                  : 'bg-zinc-800 text-zinc-500 opacity-50'
              }`}
            >
              Nível {cat.replace('M', '')}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4">
        {(() => {
          const categories = ['M1', 'M2', 'M3', 'M4', 'M5'];
          return categories.filter(c => visibleCategories.includes(c)).map((cat, catIdx) => {
            const catTeams = teams.filter(t => t.category === cat);
            if (catTeams.length === 0) return null;

            // Find actual index in the full categories array for gate logic
            const actualCatIdx = categories.indexOf(cat);

            return (
              <React.Fragment key={cat}>
                {actualCatIdx > 0 && (
                  <div className="relative py-8 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t-2 border-dashed border-zinc-800"></div>
                    </div>
                    {cat !== 'M1' && cat !== 'M2' && (
                      <div className={`relative glass px-6 py-2 rounded-full border-zinc-800 flex items-center gap-3 ${teams.some(t => t.category === categories[actualCatIdx] && t.gatesOpen) ? 'ring-2 ring-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : ''}`}>
                        {teams.some(t => t.category === categories[actualCatIdx] && t.gatesOpen) ? (
                          <>
                            <Zap size={16} className="text-emerald-500 animate-bounce" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-500">Confronto de Nível Ativo</span>
                          </>
                        ) : (
                          <>
                            <DoorClosed size={16} className="text-zinc-500" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Portão Fechado</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${
                      cat === 'M1' ? 'from-amber-400 to-orange-500' :
                      cat === 'M2' ? 'from-red-500 to-red-700' :
                      cat === 'M3' ? 'from-orange-400 to-orange-700' :
                      cat === 'M4' ? 'from-yellow-400 to-yellow-600' :
                      'from-emerald-400 to-emerald-600'
                    }`} />
                    <h3 className={`text-sm font-black uppercase tracking-[0.2em] ${cat === 'M1' ? 'text-amber-500' : 'text-zinc-400'}`}>
                      {cat === 'M1' ? 'Nível Ouro (Campeão)' : `Categoria ${cat}`}
                    </h3>
                  </div>
                  
                  {catTeams.map((team, index) => {
                    const actualIsGuardian = index === 0 && (cat === 'M3' || cat === 'M4' || cat === 'M5');
                    
                    // Check if this team is in a promotion match (Gate Open)
                    // Either they are the guardian who opened the gate, 
                    // or they are the last team of the tier above being challenged.
                    const tierBelow = categories[actualCatIdx + 1];
                    const guardianBelow = tierBelow ? teams.filter(t => t.category === tierBelow).sort((a, b) => b.position - a.position)[0] : null;
                    const isInPromotionMatch = (team.gatesOpen) || (index === catTeams.length - 1 && guardianBelow?.gatesOpen);
                    const isChallenger = team.gatesOpen;
                    const isDefender = index === catTeams.length - 1 && guardianBelow?.gatesOpen;

                    return (
                      <div key={team.id} className="relative">
                        {isInPromotionMatch && (
                          <div className={`absolute -inset-2 border-2 ${isChallenger ? 'border-emerald-500/50' : 'border-red-500/50'} bg-gradient-to-br ${isChallenger ? 'from-emerald-500/10' : 'from-red-500/10'} to-transparent rounded-[2rem] -z-10 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.1)]`}>
                            <div className={`absolute -top-3 ${isChallenger ? 'right-4 bg-emerald-500' : 'left-4 bg-red-500'} text-black text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1`}>
                              <Zap size={10} fill="currentColor" /> {isChallenger ? 'Desafiante de Subida' : 'Defensor de Nível'}
                            </div>
                          </div>
                        )}
                        
                        {actualIsGuardian && (
                          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                            <div className="bg-amber-500 text-black text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg flex items-center gap-1">
                              <Shield size={10} /> Guardião
                            </div>
                          </div>
                        )}
                        
                        <TeamCard 
                          team={team} 
                          index={index} 
                          isExpanded={expandedTeamId === team.id}
                          onToggle={() => setExpandedTeamId(expandedTeamId === team.id ? null : team.id)}
                          onChallenge={handleChallenge}
                          challenges={challenges}
                          teams={teams}
                          setActiveTab={setActiveTab}
                        />

                        {/* Manual gate opening moved to Admin Panel */}
                      </div>
                    );
                  })}
                </div>
              </React.Fragment>
            );
          });
        })()}
      </div>
    </div>
  );
};

const ChallengesView = ({ teams, handleValidateResult }: { teams: Team[], handleValidateResult: (c: Challenge, a: boolean, cb?: () => void) => void }) => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [showResultModal, setShowResultModal] = useState<Challenge | null>(null);
  const [showDisputeModal, setShowDisputeModal] = useState<Challenge | null>(null);
  const [disputeReason, setDisputeReason] = useState('');
  const [customCourtValues, setCustomCourtValues] = useState<{[key: string]: string}>({});
  const [result, setResult] = useState({
    set1Challenger: '',
    set1Defender: '',
    set2Challenger: '',
    set2Defender: '',
    set3Challenger: '',
    set3Defender: '',
    winnerId: '',
    challengerUsedSubstitute: false,
    defenderUsedSubstitute: false
  });

  const inputRefs = {
    set1C: useRef<HTMLInputElement>(null),
    set1D: useRef<HTMLInputElement>(null),
    set2C: useRef<HTMLInputElement>(null),
    set2D: useRef<HTMLInputElement>(null),
    set3C: useRef<HTMLInputElement>(null),
    set3D: useRef<HTMLInputElement>(null),
  };

  const handleResultInput = (field: keyof typeof result, value: string, nextRef?: React.RefObject<HTMLInputElement>) => {
    const digit = value.replace(/\D/g, '').slice(0, 1);
    setResult(prev => ({ ...prev, [field]: digit }));
    if (digit && nextRef?.current) {
      nextRef.current.focus();
    }
  };

  useEffect(() => {
    if (showResultModal) {
      setResult({
        set1Challenger: '',
        set1Defender: '',
        set2Challenger: '',
        set2Defender: '',
        set3Challenger: '',
        set3Defender: '',
        winnerId: '',
        challengerUsedSubstitute: false,
        defenderUsedSubstitute: false
      });
    }
  }, [showResultModal]);

  useEffect(() => {
    if (showResultModal) {
      const s1C = parseInt(result.set1Challenger);
      const s1D = parseInt(result.set1Defender);
      const s2C = parseInt(result.set2Challenger);
      const s2D = parseInt(result.set2Defender);
      const s3C = parseInt(result.set3Challenger);
      const s3D = parseInt(result.set3Defender);

      let challengerSets = 0;
      let defenderSets = 0;

      if (isValidPadelScore(s1C, s1D)) {
        if (s1C > s1D) challengerSets++; else defenderSets++;
      }
      if (isValidPadelScore(s2C, s2D)) {
        if (s2C > s2D) challengerSets++; else defenderSets++;
      }
      if (isValidPadelScore(s3C, s3D)) {
        if (s3C > s3D) challengerSets++; else defenderSets++;
      }

      if (challengerSets >= 2) {
        setResult(prev => ({ ...prev, winnerId: showResultModal.challengerId }));
      } else if (defenderSets >= 2) {
        setResult(prev => ({ ...prev, winnerId: showResultModal.defenderId }));
      } else {
        setResult(prev => ({ ...prev, winnerId: '' }));
      }
    }
  }, [result.set1Challenger, result.set1Defender, result.set2Challenger, result.set2Defender, result.set3Challenger, result.set3Defender, showResultModal]);

  const { user, profile } = useAuth();

  const handleContestChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showDisputeModal) return;

    try {
      await updateDoc(doc(db, 'challenges', showDisputeModal.id), {
        status: 'disputed',
        disputeReason: disputeReason,
        disputedAt: new Date().toISOString()
      });
      toast.success('Desafio contestado! O administrador irá analisar.');
      setShowDisputeModal(null);
      setDisputeReason('');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'challenges'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge));
      setChallenges(data);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'challenges'));

    return unsubscribe;
  }, []);

  const handleUpdateStatus = async (challengeId: string, status: string) => {
    try {
      await updateDoc(doc(db, 'challenges', challengeId), { status });
      toast.success(`Desafio ${status === 'accepted' ? 'aceite' : 'recusado'}!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleUpdateMatchDetails = async (challengeId: string, details: { matchDate: string, matchTime: string, matchCourt: string }) => {
    try {
      await updateDoc(doc(db, 'challenges', challengeId), details);
      toast.success('Detalhes do jogo atualizados!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleVote = async (challenge: Challenge, teamId: string) => {
    if (!user) {
      toast.error('Precisas de estar logado para votar!');
      return;
    }

    if (challenge.votes?.[user.uid]) {
      toast.error('Já votaste neste desafio!');
      return;
    }

    try {
      const newVotes = { ...(challenge.votes || {}), [user.uid]: teamId };
      const voteCounts = Object.values(newVotes).reduce((acc: { [key: string]: number }, tid) => {
        acc[tid] = (acc[tid] || 0) + 1;
        return acc;
      }, {});

      const totalVotes = Object.values(voteCounts).reduce((a, b) => a + b, 0);
      
      // Calculate underdog status
      const challengerVotes = voteCounts[challenge.challengerId] || 0;
      const defenderVotes = voteCounts[challenge.defenderId] || 0;
      
      const challengerPercent = totalVotes > 0 ? (challengerVotes / totalVotes) * 100 : 50;
      const defenderPercent = totalVotes > 0 ? (defenderVotes / totalVotes) * 100 : 50;

      await updateDoc(doc(db, 'challenges', challenge.id), {
        votes: newVotes,
        isUnderdog: challengerPercent < 35 ? challenge.challengerId : defenderPercent < 35 ? challenge.defenderId : null
      });

      toast.success('Voto registado!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleSubmitResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showResultModal) return;

    const challenge = showResultModal;
    
    const s1C = parseInt(result.set1Challenger);
    const s1D = parseInt(result.set1Defender);
    const s2C = parseInt(result.set2Challenger);
    const s2D = parseInt(result.set2Defender);
    
    if (!isValidPadelScore(s1C, s1D) || !isValidPadelScore(s2C, s2D)) {
      toast.error('Os resultados dos sets 1 e 2 devem ser válidos (ex: 6-4, 7-5, 7-6).');
      return;
    }

    const s3C = parseInt(result.set3Challenger);
    const s3D = parseInt(result.set3Defender);
    if (result.set3Challenger && result.set3Defender && !isValidPadelScore(s3C, s3D)) {
      toast.error('O resultado do set 3 deve ser válido.');
      return;
    }

    const scoreStr = `${s1C}-${s1D}, ${s2C}-${s2D}${result.set3Challenger ? `, ${s3C}-${s3D}` : ''}`;

    try {
      await updateDoc(doc(db, 'challenges', challenge.id), { 
        status: 'pending_validation',
        pendingResult: {
          set1: `${s1C}-${s1D}`,
          set2: `${s2C}-${s2D}`,
          set3: result.set3Challenger ? `${s3C}-${s3D}` : '',
          winnerId: result.winnerId || '',
          submittedBy: profile?.teamId || '',
          submittedAt: new Date().toISOString(),
          challengerUsedSubstitute: result.challengerUsedSubstitute,
          defenderUsedSubstitute: result.defenderUsedSubstitute
        },
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24h to validate
      });

      toast.success('Resultado submetido! Aguarda a validação do adversário.');
      setShowResultModal(null);
      setResult({ 
        set1Challenger: '', 
        set1Defender: '', 
        set2Challenger: '', 
        set2Defender: '', 
        set3Challenger: '', 
        set3Defender: '', 
        winnerId: '',
        challengerUsedSubstitute: false,
        defenderUsedSubstitute: false
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-display font-black tracking-tight">DESAFIOS</h2>
          <p className="text-zinc-500">Gere e aceita desafios para subir no ranking.</p>
        </div>
      </div>

      {/* My Challenges Section */}
      {profile?.teamId && challenges.some(c => c.challengerId === profile.teamId || c.defenderId === profile.teamId) && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 px-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-emerald-500">Os Meus Desafios</h3>
          </div>
          <div className="grid gap-4">
            {challenges
              .filter(c => c.challengerId === profile.teamId || c.defenderId === profile.teamId)
              .map(challenge => {
                const challenger = teams.find(t => t.id === challenge.challengerId);
                const defender = teams.find(t => t.id === challenge.defenderId);

                return (
                  <div key={challenge.id} className={`glass p-6 rounded-3xl space-y-4 relative overflow-hidden ${
                    challenge.isPromotionMatch 
                      ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                      : 'border-emerald-500/20 bg-emerald-500/5'
                  }`}>
                    {challenge.isPromotionMatch && (
                      <div className="absolute top-0 right-0">
                        <div className="bg-emerald-500 text-black text-[7px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-widest flex items-center gap-1">
                          <Zap size={8} fill="currentColor" /> Confronto de Nível
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <Calendar size={16} />
                        <span className="text-xs font-medium">{new Date(challenge.createdAt).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                        challenge.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                        challenge.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-500' :
                        challenge.status === 'pending_validation' ? 'bg-orange-500/10 text-orange-500' :
                        challenge.status === 'played' ? 'bg-indigo-500/10 text-indigo-500' :
                        challenge.status === 'conflict' ? 'bg-red-500/10 text-red-500' :
                        'bg-zinc-800 text-zinc-500'
                      }`}>
                        {challenge.status === 'pending_validation' ? 'Aguardando Validação' : 
                         challenge.status === 'conflict' ? 'Conflito' : challenge.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      {/* Defender First */}
                      <div className="flex-1 text-center">
                        <div className="flex flex-col items-center gap-1 mb-2">
                          <Shield size={20} className="text-indigo-400" />
                          <p className="text-[8px] text-indigo-400 uppercase tracking-[0.2em] font-black">Defensor</p>
                        </div>
                        <p className="font-bold text-white text-lg">{defender?.name || '...'}</p>
                      </div>

                      <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
                        <span className="text-sm font-black text-zinc-500 italic">VS</span>
                      </div>

                      {/* Challenger Second */}
                      <div className="flex-1 text-center">
                        <div className="flex flex-col items-center gap-1 mb-2">
                          <Swords size={20} className="text-orange-500" />
                          <p className="text-[8px] text-orange-500 uppercase tracking-[0.2em] font-black">Atacante</p>
                        </div>
                        <p className="font-bold text-white text-lg">{challenger?.name || '...'}</p>
                      </div>
                    </div>

                    {/* Match Details for Accepted Challenges */}
                    {challenge.status === 'accepted' && (
                      <div className="pt-4 border-t border-emerald-500/10 space-y-4">
                        <div className="grid grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block px-1">Data</label>
                            <input 
                              type="date" 
                              value={challenge.matchDate || ''} 
                              onChange={(e) => updateDoc(doc(db, 'challenges', challenge.id), { matchDate: e.target.value })}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500/50 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block px-1">Hora</label>
                            <input 
                              type="time" 
                              value={challenge.matchTime || ''} 
                              onChange={(e) => updateDoc(doc(db, 'challenges', challenge.id), { matchTime: e.target.value })}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500/50 outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] font-black text-zinc-500 uppercase tracking-widest block px-1">Local</label>
                            <select 
                              value={COURT_NAMES.includes(challenge.matchCourt || '') ? (challenge.matchCourt || '') : (challenge.matchCourt ? 'Outro' : '')} 
                              onChange={(e) => {
                                if (e.target.value === 'Outro') {
                                  setCustomCourtValues(prev => ({ ...prev, [challenge.id]: challenge.matchCourt || '' }));
                                } else {
                                  updateDoc(doc(db, 'challenges', challenge.id), { matchCourt: e.target.value });
                                  setCustomCourtValues(prev => {
                                    const next = { ...prev };
                                    delete next[challenge.id];
                                    return next;
                                  });
                                }
                              }}
                              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500/50 outline-none transition-all appearance-none"
                            >
                              <option value="">Selecionar...</option>
                              {COURT_NAMES.map(name => (
                                <option key={name} value={name}>{name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Custom Court Input */}
                        {(customCourtValues[challenge.id] !== undefined || (challenge.matchCourt && !COURT_NAMES.includes(challenge.matchCourt))) && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            className="flex gap-2"
                          >
                            <input 
                              type="text"
                              placeholder="Nome do campo..."
                              value={customCourtValues[challenge.id] ?? challenge.matchCourt ?? ''}
                              onChange={(e) => setCustomCourtValues(prev => ({ ...prev, [challenge.id]: e.target.value }))}
                              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white focus:border-emerald-500/50 outline-none transition-all"
                            />
                            <button 
                              onClick={() => {
                                const val = customCourtValues[challenge.id] ?? challenge.matchCourt;
                                if (val) {
                                  updateDoc(doc(db, 'challenges', challenge.id), { matchCourt: val });
                                  setCustomCourtValues(prev => {
                                    const next = { ...prev };
                                    delete next[challenge.id];
                                    return next;
                                  });
                                  toast.success('Local atualizado!');
                                }
                              }}
                              className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 transition-all"
                            >
                              Submeter
                            </button>
                          </motion.div>
                        )}
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setShowResultModal(challenge)}
                            className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
                          >
                            <Trophy size={16} /> Resultado
                          </button>
                          {profile?.teamId === challenge.defenderId && (
                            <button 
                              onClick={() => setShowDisputeModal(challenge)}
                              className="flex-1 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2"
                              title="Contestar Desafio"
                            >
                              <Bell size={16} /> Contestar
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Pending Actions */}
                    {challenge.status === 'pending' && profile?.teamId === challenge.defenderId && (
                      <div className="flex gap-2 pt-2">
                        <button 
                          onClick={() => handleUpdateStatus(challenge.id, 'accepted')}
                          className="flex-1 py-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          <CheckCircle2 size={16} /> Aceitar
                        </button>
                        <button 
                          onClick={() => handleUpdateStatus(challenge.id, 'rejected')}
                          className="flex-1 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                        >
                          <XCircle size={16} /> Recusar
                        </button>
                      </div>
                    )}

                    {/* Validation Actions */}
                    {challenge.status === 'pending_validation' && profile?.teamId !== challenge.pendingResult?.submittedBy && (
                      <div className="space-y-3 pt-4 border-t border-emerald-500/10">
                        <div className="text-center bg-zinc-900/50 p-3 rounded-2xl">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-1">Resultado Submetido</p>
                          <p className="text-xl font-display font-black text-white">
                            {challenge.pendingResult?.set1}, {challenge.pendingResult?.set2}{challenge.pendingResult?.set3 ? `, ${challenge.pendingResult.set3}` : ''}
                          </p>
                          <p className="text-[10px] text-emerald-500 font-bold mt-1">
                            Vencedor: {challenge.pendingResult?.winnerId === challenge.challengerId ? 'Atacante' : 'Defensor'}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleValidateResult(challenge, true)}
                            className="flex-1 py-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-500 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                          >
                            <CheckCircle2 size={16} /> Concordar
                          </button>
                          <button 
                            onClick={() => handleValidateResult(challenge, false, () => setShowResultModal(challenge))}
                            className="flex-1 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                          >
                            <XCircle size={16} /> Discordar
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Played Status */}
                    {challenge.status === 'played' && (
                      <div className="space-y-4 pt-4 border-t border-emerald-500/10">
                        <div className="text-center bg-zinc-900/50 p-3 rounded-2xl">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-1">Resultado Final</p>
                          <p className="text-xl font-display font-black text-white">{(challenge as any).result}</p>
                          {challenge.isRevenge && (
                            <div className="flex items-center justify-center gap-1 text-orange-500 mt-1">
                              <Zap size={12} />
                              <span className="text-[10px] font-black uppercase tracking-widest">Desforra</span>
                            </div>
                          )}
                        </div>

                        {/* Revenge Option */}
                        {(() => {
                          const myTeam = teams.find(t => t.id === profile?.teamId);
                          const iLost = challenge.winnerId !== profile?.teamId;
                          const isChallenger = challenge.challengerId === profile?.teamId;
                          const canRevenge = iLost && isChallenger && !challenge.isRevenge && (myTeam?.revengeTrumps || 0) > 0;

                          if (canRevenge) {
                            return (
                              <button 
                                onClick={async () => {
                                  if (!window.confirm('Queres usar um trunfo de Desforra? Terás 72h para realizar o novo jogo e o teu streak será resetado.')) return;
                                  try {
                                    const batch: Promise<any>[] = [];
                                    batch.push(updateDoc(doc(db, 'teams', myTeam!.id), { 
                                      revengeTrumps: myTeam!.revengeTrumps - 1,
                                      streak: 0,
                                      isBlocked: true
                                    }));
                                    batch.push(updateDoc(doc(db, 'teams', challenge.defenderId), { isBlocked: true }));
                                    await addDoc(collection(db, 'challenges'), {
                                      challengerId: challenge.challengerId,
                                      defenderId: challenge.defenderId,
                                      challengerName: challenge.challengerName,
                                      defenderName: challenge.defenderName,
                                      status: 'accepted',
                                      createdAt: new Date().toISOString(),
                                      isRevenge: true,
                                      expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString()
                                    });
                                    batch.push(updateDoc(doc(db, 'challenges', challenge.id), { isRevenge: true }));
                                    await Promise.all(batch);
                                    toast.success('Desforra lançada! Tens 72h.');
                                  } catch (error) {
                                    handleFirestoreError(error, OperationType.CREATE, 'challenges');
                                  }
                                }}
                                className="w-full py-3 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
                              >
                                <Zap size={16} /> Usar Desforra
                              </button>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center gap-2 px-2">
          <div className="w-2 h-2 rounded-full bg-zinc-800" />
          <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-500">Todos os Desafios</h3>
        </div>
        <div className="grid gap-4">
          {challenges.length === 0 ? (
            <div className="glass p-12 rounded-3xl text-center">
              <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Swords className="text-zinc-600" size={32} />
              </div>
              <p className="text-zinc-500">Ainda não há desafios ativos.</p>
            </div>
          ) : (
            challenges
              .filter(c => c.challengerId !== profile?.teamId && c.defenderId !== profile?.teamId)
              .map((challenge) => {
                const challenger = teams.find(t => t.id === challenge.challengerId);
                const defender = teams.find(t => t.id === challenge.defenderId);

                return (
                  <div key={challenge.id} className="glass p-6 rounded-3xl space-y-4 opacity-70 grayscale-[0.5]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-zinc-500">
                        <Calendar size={16} />
                        <span className="text-xs font-medium">{new Date(challenge.createdAt).toLocaleDateString()}</span>
                      </div>
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                        challenge.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                        challenge.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-500' :
                        challenge.status === 'pending_validation' ? 'bg-orange-500/10 text-orange-500' :
                        challenge.status === 'played' ? 'bg-indigo-500/10 text-indigo-500' :
                        challenge.status === 'conflict' ? 'bg-red-500/10 text-red-500' :
                        'bg-zinc-800 text-zinc-500'
                      }`}>
                        {challenge.status === 'pending_validation' ? 'Aguardando Validação' : 
                         challenge.status === 'conflict' ? 'Conflito' : challenge.status}
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 text-center">
                        <Shield size={16} className="text-zinc-500 mx-auto mb-1" />
                        <p className="text-[8px] text-zinc-500 uppercase tracking-widest mb-1">Defensor</p>
                        <p className="font-bold text-white">{defender?.name || '...'}</p>
                      </div>
                      <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-xs font-black text-zinc-500 italic">VS</span>
                      </div>
                      <div className="flex-1 text-center">
                        <Swords size={16} className="text-zinc-500 mx-auto mb-1" />
                        <p className="text-[8px] text-zinc-500 uppercase tracking-widest mb-1">Atacante</p>
                        <p className="font-bold text-white">{challenger?.name || '...'}</p>
                      </div>
                    </div>

                    {challenge.status === 'accepted' && (
                      <div className="flex justify-around pt-2 border-t border-zinc-800/50">
                        <button 
                          onClick={() => handleVote(challenge, challenge.defenderId)}
                          disabled={!!challenge.votes?.[user?.uid || '']}
                          className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black transition-all ${
                            challenge.votes?.[user?.uid || ''] === challenge.defenderId ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-500'
                          } hover:scale-105 disabled:opacity-50`}
                        >
                          <Heart size={10} fill={challenge.votes?.[user?.uid || ''] === challenge.defenderId ? 'currentColor' : 'none'} />
                          {Object.values(challenge.votes || {}).filter(v => v === challenge.defenderId).length}
                        </button>
                        <button 
                          onClick={() => handleVote(challenge, challenge.challengerId)}
                          disabled={!!challenge.votes?.[user?.uid || '']}
                          className={`flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black transition-all ${
                            challenge.votes?.[user?.uid || ''] === challenge.challengerId ? 'bg-orange-500 text-white' : 'bg-zinc-800 text-zinc-500'
                          } hover:scale-105 disabled:opacity-50`}
                        >
                          <Heart size={10} fill={challenge.votes?.[user?.uid || ''] === challenge.challengerId ? 'currentColor' : 'none'} />
                          {Object.values(challenge.votes || {}).filter(v => v === challenge.challengerId).length}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
          )}
        </div>
      </div>

      {/* Dispute Modal */}
      <AnimatePresence>
        {showDisputeModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full glass p-8 rounded-[2.5rem] card-shadow"
            >
              <h3 className="text-2xl font-display font-black mb-2 uppercase">Contestar Desafio</h3>
              <p className="text-zinc-500 text-sm mb-6">Explica o motivo da contestação. O administrador irá analisar o teu pedido.</p>
              <form onSubmit={handleContestChallenge} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Motivo</label>
                  <textarea 
                    required 
                    value={disputeReason} 
                    onChange={e => setDisputeReason(e.target.value)} 
                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white min-h-[120px] focus:ring-2 focus:ring-red-500 outline-none transition-all" 
                    placeholder="Ex: Indisponibilidade total nas próximas 72h..."
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowDisputeModal(null)} className="flex-1 py-4 bg-zinc-800 text-white font-bold rounded-2xl">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-red-600 text-white font-bold rounded-2xl shadow-lg shadow-red-600/20">Submeter</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showResultModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-lg w-full glass p-8 rounded-[2.5rem] card-shadow"
            >
              <h3 className="text-2xl font-display font-black mb-6 uppercase">Introduzir Resultado</h3>
              <form onSubmit={handleSubmitResult} className="space-y-8">
                <div className="grid grid-cols-4 gap-4 items-end">
                  <div className="col-span-1" />
                  <div className="text-center"><p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">1º Set</p></div>
                  <div className="text-center"><p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">2º Set</p></div>
                  <div className="text-center"><p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">3º Set</p></div>

                  {/* Team Entering Row */}
                  <div className="text-right pr-2">
                    <p className="text-[10px] font-black text-emerald-500 uppercase truncate">{teams.find(t => t.id === profile?.teamId)?.name || 'A Minha Equipa'}</p>
                  </div>
                  <input 
                    ref={inputRefs.set1C}
                    required 
                    value={result.set1Challenger} 
                    onChange={e => handleResultInput('set1Challenger', e.target.value, inputRefs.set1D)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set2C}
                    required 
                    value={result.set2Challenger} 
                    onChange={e => handleResultInput('set2Challenger', e.target.value, inputRefs.set2D)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set3C}
                    value={result.set3Challenger} 
                    onChange={e => handleResultInput('set3Challenger', e.target.value, inputRefs.set3D)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />

                  {/* Opponent Row */}
                  <div className="text-right pr-2">
                    <p className="text-[10px] font-black text-zinc-500 uppercase truncate">
                      {teams.find(t => t.id === (showResultModal.challengerId === profile?.teamId ? showResultModal.defenderId : showResultModal.challengerId))?.name || 'Adversário'}
                    </p>
                  </div>
                  <input 
                    ref={inputRefs.set1D}
                    required 
                    value={result.set1Defender} 
                    onChange={e => handleResultInput('set1Defender', e.target.value, inputRefs.set2C)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set2D}
                    required 
                    value={result.set2Defender} 
                    onChange={e => handleResultInput('set2Defender', e.target.value, inputRefs.set3C)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set3D}
                    value={result.set3Defender} 
                    onChange={e => handleResultInput('set3Defender', e.target.value)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                </div>

                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4 text-center">Opções de Jogo</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      type="button"
                      onClick={() => setResult(prev => ({ ...prev, challengerUsedSubstitute: !prev.challengerUsedSubstitute }))}
                      className={`py-3 rounded-xl font-bold text-[8px] uppercase tracking-widest border transition-all ${result.challengerUsedSubstitute ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                    >
                      {teams.find(t => t.id === showResultModal.challengerId)?.name} Usou Substituto
                    </button>
                    <button 
                      type="button"
                      onClick={() => setResult(prev => ({ ...prev, defenderUsedSubstitute: !prev.defenderUsedSubstitute }))}
                      className={`py-3 rounded-xl font-bold text-[8px] uppercase tracking-widest border transition-all ${result.defenderUsedSubstitute ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                    >
                      {teams.find(t => t.id === showResultModal.defenderId)?.name} Usou Substituto
                    </button>
                  </div>
                  <p className="text-[8px] text-zinc-600 mt-3 text-center italic">* Vitórias com substituto garantem apenas 50% dos pontos (5 pts).</p>
                </div>

                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 text-center">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Vencedor Detectado</p>
                  {result.winnerId ? (
                    <div className="flex items-center justify-center gap-3">
                      <Trophy className="text-amber-400" size={24} />
                      <p className="text-xl font-display font-black text-white">
                        {teams.find(t => t.id === result.winnerId)?.name}
                      </p>
                    </div>
                  ) : (
                    <p className="text-zinc-600 italic text-sm">Preenche os resultados para determinar o vencedor</p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowResultModal(null)} className="flex-1 py-4 bg-zinc-800 text-white font-bold rounded-2xl">Cancelar</button>
                  <button type="submit" disabled={!result.winnerId} className="flex-1 py-4 bg-emerald-600 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20">Confirmar</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ManageTeam = ({ team, teams }: { team: Team, teams: Team[] }) => {
  const { profile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [shieldTimer, setShieldTimer] = useState<number>(getShieldTimeRemaining(team));

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (team.shieldActive && team.shieldActivatedAt) {
      interval = setInterval(() => {
        const remaining = getShieldTimeRemaining(team);
        setShieldTimer(remaining);
        if (remaining <= 0) {
          updateDoc(doc(db, 'teams', team.id), {
            shieldActive: false,
            shieldActivatedAt: null,
            shieldTimeRemaining: 0
          });
          clearInterval(interval);
          toast.error('A tua proteção expirou!');
        }
      }, 1000);
    } else {
      setShieldTimer(team.shieldTimeRemaining || 0);
    }
    return () => clearInterval(interval);
  }, [team]);

  const handleToggleShield = async () => {
    const { isGuardian, isLast, isChampion } = getTeamStatusInLevel(team, teams);
    
    if (!team.shieldActive) {
      // Trying to activate
      if (isGuardian || isLast || isChampion) {
        toast.error('Não podes usar proteção sendo Guardião, Último do Nível ou Campeão!');
        return;
      }
      
      let timeToAdd = team.shieldTimeRemaining || 0;
      let trumpsToUse = 0;

      if (timeToAdd <= 0) {
        if (team.shieldTrumps > 0) {
          timeToAdd = 10 * 24 * 60 * 60; // 10 days in seconds
          trumpsToUse = 1;
        } else {
          toast.error('Não tens Trunfos de Proteção disponíveis!');
          return;
        }
      }

      await updateDoc(doc(db, 'teams', team.id), {
        shieldActive: true,
        shieldActivatedAt: new Date().toISOString(),
        shieldTimeRemaining: timeToAdd,
        shieldTrumps: team.shieldTrumps - trumpsToUse
      });
      toast.success('Proteção ativada!');
    } else {
      // Deactivating
      const remaining = getShieldTimeRemaining(team);
      await updateDoc(doc(db, 'teams', team.id), {
        shieldActive: false,
        shieldActivatedAt: null,
        shieldTimeRemaining: remaining
      });
      toast.success('Proteção pausada!');
    }
  };

  const [editData, setEditData] = useState({
    name: team.name,
    player1: team.player1,
    player2: team.player2,
    photoUrl: team.photoUrl || ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const needsApproval = editData.name !== team.name || editData.player1 !== team.player1 || editData.player2 !== team.player2;
      
      if (needsApproval) {
        await updateDoc(doc(db, 'teams', team.id), {
          pendingUpdate: {
            ...editData,
            submittedAt: new Date().toISOString()
          }
        });
        toast.success('Pedido de alteração enviado para aprovação do Admin!');
      } else if (editData.photoUrl !== team.photoUrl) {
        await updateDoc(doc(db, 'teams', team.id), {
          photoUrl: editData.photoUrl
        });
        toast.success('Foto de perfil atualizada!');
      }
      setIsEditing(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'teams');
    }
  };

  return (
    <div className="glass p-6 rounded-[2.5rem] border-emerald-500/30 bg-emerald-500/5 mb-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-black">
            <Settings size={24} />
          </div>
          <div>
            <h3 className="text-xl font-display font-black uppercase tracking-tight">Gerir a Minha Equipa</h3>
            <p className="text-zinc-500 text-xs uppercase tracking-widest font-bold">
              {team.captainId === profile?.uid ? 'És o Capitão desta equipa' : 'Membro da equipa'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleToggleShield}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
              isTeamShielded(team, teams) 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            <Shield size={14} fill={isTeamShielded(team, teams) ? "currentColor" : "none"} />
            {isTeamShielded(team, teams) ? 'Proteção Ativa' : 'Ativar Proteção'}
          </button>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all"
          >
            {isEditing ? 'Cancelar' : 'Editar'}
          </button>
        </div>
      </div>

      {isTeamShielded(team, teams) && (
        <div className="mb-6 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 animate-pulse">
              <Shield size={20} />
            </div>
            <div>
              <p className="text-xs font-black text-indigo-400 uppercase tracking-widest">Tempo de Proteção Restante</p>
              <p className="text-lg font-display font-black text-white">
                {Math.floor(shieldTimer / 86400)}d {Math.floor((shieldTimer % 86400) / 3600)}h {Math.floor((shieldTimer % 3600) / 60)}m {Math.floor(shieldTimer % 60)}s
              </p>
            </div>
          </div>
          <button 
            onClick={handleToggleShield}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all"
          >
            Pausar
          </button>
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Nome da Equipa</label>
              <input 
                value={editData.name || ''}
                onChange={e => setEditData({...editData, name: e.target.value})}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Foto URL</label>
              <div className="flex gap-2">
                <input 
                  value={editData.photoUrl || ''}
                  onChange={e => setEditData({...editData, photoUrl: e.target.value})}
                  className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <label className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl cursor-pointer transition-all flex items-center justify-center shrink-0">
                  <Camera size={20} />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 500000) {
                          toast.error('Imagem muito grande! Máximo 500KB.');
                          return;
                        }
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setEditData({...editData, photoUrl: reader.result as string});
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Jogador 1</label>
              <input 
                value={editData.player1 || ''}
                onChange={e => setEditData({...editData, player1: e.target.value})}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Jogador 2</label>
              <input 
                value={editData.player2 || ''}
                onChange={e => setEditData({...editData, player2: e.target.value})}
                className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
          {team.pendingUpdate && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center gap-3">
              <Clock size={16} className="text-amber-500" />
              <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Tens um pedido de alteração pendente de aprovação.</p>
            </div>
          )}
          <button 
            type="submit"
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-emerald-600/20"
          >
            Guardar Alterações
          </button>
        </form>
      ) : (
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl border-2 border-emerald-500/30 overflow-hidden bg-zinc-900">
            <SafeImage src={team.photoUrl || ''} alt={team.name} className="w-full h-full object-cover" fallback={<Users size={32} className="m-auto text-zinc-700" />} />
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-white leading-none mb-1">{team.name}</h4>
            <p className="text-zinc-500 font-medium">{team.player1} & {team.player2}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase tracking-widest rounded-full border border-emerald-500/20">
                Posição {team.position}
              </span>
              <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-[8px] font-black uppercase tracking-widest rounded-full">
                {team.category}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const TeamsView = ({ teams, setActiveTab }: { teams: Team[], setActiveTab: (t: string) => void }) => {
  const { user, profile } = useAuth();
  const myTeam = teams.find(t => t.id === profile?.teamId);

  if (!myTeam) {
    return (
      <div className="space-y-8 pb-24 lg:pb-0">
        <div className="flex flex-col gap-2">
          <h2 className="text-3xl font-display font-black tracking-tight uppercase">A Minha Equipa</h2>
          <p className="text-zinc-500">Ainda não fazes parte de nenhuma equipa.</p>
        </div>
        
        <div className="glass p-12 rounded-[3rem] text-center border-dashed border-zinc-800">
          <div className="w-20 h-20 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users size={40} className="text-zinc-700" />
          </div>
          <h3 className="text-xl font-display font-black text-white mb-2 uppercase">Cria ou Junta-te a uma Equipa</h3>
          <p className="text-zinc-500 max-w-md mx-auto mb-8">Para começares a competir na liga, precisas de estar numa equipa. Fala com o administrador para seres adicionado.</p>
          <button 
            onClick={() => setActiveTab('ranking')}
            className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-emerald-600/20"
          >
            Ver Ranking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-display font-black tracking-tight uppercase">A Minha Equipa</h2>
        <p className="text-zinc-500">Gere a tua equipa e consulta o histórico de jogos.</p>
      </div>

      <ManageTeam team={myTeam} teams={teams} />

      {/* Match History Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <History size={20} className="text-emerald-500" />
          <h3 className="text-xl font-display font-black uppercase tracking-tight">Histórico de Jogos</h3>
        </div>

        <div className="grid gap-4">
          {!myTeam.matchHistory || myTeam.matchHistory.length === 0 ? (
            <div className="glass p-12 rounded-[2.5rem] text-center border-dashed border-zinc-800">
              <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest italic">Ainda não realizaste nenhum jogo oficial.</p>
            </div>
          ) : (
            myTeam.matchHistory.map((match, idx) => (
              <div key={idx} className="glass p-6 rounded-[2rem] flex items-center justify-between gap-4 border-zinc-800/50 hover:border-emerald-500/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                    match.wasWinner ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                  }`}>
                    {match.wasWinner ? 'V' : 'D'}
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-1">Contra</p>
                    <h4 className="text-lg font-display font-black text-white uppercase">{match.opponentName}</h4>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-1">Resultado</p>
                  <p className="text-xl font-display font-black text-white">{match.result}</p>
                  <div className="flex items-center justify-end gap-2 mt-1">
                    <Calendar size={10} className="text-zinc-600" />
                    <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                      {new Date(match.date).toLocaleDateString('pt-PT')}
                    </span>
                    {match.isRevenge && (
                      <span className="px-2 py-0.5 bg-orange-500/10 text-orange-500 text-[8px] font-black uppercase tracking-widest rounded-full border border-orange-500/20 ml-2">
                        Desforra
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const LoginView = () => {
  const { login } = useAuth();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-900/20 via-zinc-950 to-zinc-950">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass p-8 lg:p-12 rounded-[2.5rem] card-shadow text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500" />
        
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-32 h-32 bg-white/5 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-500/10 p-4 overflow-hidden border border-zinc-800"
        >
          <SafeImage 
            src="/logo.png" 
            alt="Champions League" 
            className="w-full h-full object-contain"
            fallback={<div className="text-emerald-600 font-black text-2xl">CL</div>}
          />
        </motion.div>

        <h1 className="text-4xl font-display font-black tracking-tight mb-2 uppercase">Champions League</h1>
        <p className="text-zinc-400 mb-12 leading-relaxed">
          A elite do padel nos Açores. <br/>
          Gere os teus desafios e sobe ao topo da pirâmide.
        </p>

        <button
          onClick={() => login()}
          className="w-full py-4 px-6 bg-white hover:bg-zinc-100 text-black font-bold rounded-2xl transition-all active:scale-95 flex items-center justify-center gap-3 shadow-xl"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          Entrar com Google
        </button>
      </motion.div>
    </div>
  );
};

const AdminView = ({ teams, challenges, loading, handleValidateResult, createPromotionChallenge }: { teams: Team[], challenges: Challenge[], loading: boolean, handleValidateResult: (c: Challenge, a: boolean) => void, createPromotionChallenge: (t: Team) => Promise<void> }) => {
  const [activeSubTab, setActiveSubTab] = useState<'home' | 'teams' | 'challenges' | 'gates'>('home');
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [editingChallenge, setEditingChallenge] = useState<Challenge | null>(null);
  const [showResultModal, setShowResultModal] = useState<Challenge | null>(null);
  const [expandedChallenge, setExpandedChallenge] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTeam, setNewTeam] = useState({ 
    name: '', 
    player1: '', 
    player2: '', 
    realCategory: 'M3', 
    isOpeningTournamentEntry: true 
  });
  const [result, setResult] = useState({
    set1Challenger: '',
    set1Defender: '',
    set2Challenger: '',
    set2Defender: '',
    set3Challenger: '',
    set3Defender: '',
    winnerId: '',
    challengerUsedSubstitute: false,
    defenderUsedSubstitute: false
  });

  const inputRefs = {
    set1C: useRef<HTMLInputElement>(null),
    set1D: useRef<HTMLInputElement>(null),
    set2C: useRef<HTMLInputElement>(null),
    set2D: useRef<HTMLInputElement>(null),
    set3C: useRef<HTMLInputElement>(null),
    set3D: useRef<HTMLInputElement>(null),
  };

  const handleResultInput = (field: keyof typeof result, value: string, nextRef?: React.RefObject<HTMLInputElement>) => {
    const digit = value.replace(/\D/g, '').slice(0, 1);
    setResult(prev => ({ ...prev, [field]: digit }));
    if (digit && nextRef?.current) {
      nextRef.current.focus();
    }
  };

  useEffect(() => {
    if (editingChallenge?.result) {
      const sets = editingChallenge.result.split(', ');
      const s1 = sets[0]?.split('-') || [];
      const s2 = sets[1]?.split('-') || [];
      const s3 = sets[2]?.split('-') || [];
      setResult({
        set1Challenger: s1[0] || '',
        set1Defender: s1[1] || '',
        set2Challenger: s2[0] || '',
        set2Defender: s2[1] || '',
        set3Challenger: s3[0] || '',
        set3Defender: s3[1] || '',
        winnerId: editingChallenge.winnerId || '',
        challengerUsedSubstitute: editingChallenge.challengerUsedSubstitute || false,
        defenderUsedSubstitute: editingChallenge.defenderUsedSubstitute || false
      });
    } else if (editingChallenge) {
      setResult({
        set1Challenger: '',
        set1Defender: '',
        set2Challenger: '',
        set2Defender: '',
        set3Challenger: '',
        set3Defender: '',
        winnerId: '',
        challengerUsedSubstitute: false,
        defenderUsedSubstitute: false
      });
    }
  }, [editingChallenge]);

  useEffect(() => {
    if (showResultModal || editingChallenge) {
      const s1C = parseInt(result.set1Challenger);
      const s1D = parseInt(result.set1Defender);
      const s2C = parseInt(result.set2Challenger);
      const s2D = parseInt(result.set2Defender);
      const s3C = parseInt(result.set3Challenger);
      const s3D = parseInt(result.set3Defender);

      let challengerSets = 0;
      let defenderSets = 0;

      if (isValidPadelScore(s1C, s1D)) {
        if (s1C > s1D) challengerSets++; else defenderSets++;
      }
      if (isValidPadelScore(s2C, s2D)) {
        if (s2C > s2D) challengerSets++; else defenderSets++;
      }
      if (isValidPadelScore(s3C, s3D)) {
        if (s3C > s3D) challengerSets++; else defenderSets++;
      }

      const activeChallenge = showResultModal || editingChallenge;
      if (activeChallenge) {
        if (challengerSets >= 2) {
          setResult(prev => ({ ...prev, winnerId: activeChallenge.challengerId }));
        } else if (defenderSets >= 2) {
          setResult(prev => ({ ...prev, winnerId: activeChallenge.defenderId }));
        } else {
          setResult(prev => ({ ...prev, winnerId: '' }));
        }
      }
    }
  }, [result.set1Challenger, result.set1Defender, result.set2Challenger, result.set2Defender, result.set3Challenger, result.set3Defender, showResultModal, editingChallenge]);

  const handleSubmitResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showResultModal) return;

    const challenge = showResultModal;
    
    const s1C = parseInt(result.set1Challenger);
    const s1D = parseInt(result.set1Defender);
    const s2C = parseInt(result.set2Challenger);
    const s2D = parseInt(result.set2Defender);
    
    if (!isValidPadelScore(s1C, s1D) || !isValidPadelScore(s2C, s2D)) {
      toast.error('Os resultados dos sets 1 e 2 devem ser válidos.');
      return;
    }

    const s3C = parseInt(result.set3Challenger);
    const s3D = parseInt(result.set3Defender);
    if (result.set3Challenger && result.set3Defender && !isValidPadelScore(s3C, s3D)) {
      toast.error('O resultado do set 3 deve ser válido.');
      return;
    }

    try {
      // For Admin, we validate immediately
      await updateDoc(doc(db, 'challenges', challenge.id), { 
        status: 'played',
        result: `${s1C}-${s1D}, ${s2C}-${s2D}${result.set3Challenger ? `, ${s3C}-${s3D}` : ''}`,
        winnerId: result.winnerId,
        playedAt: new Date().toISOString(),
        challengerUsedSubstitute: result.challengerUsedSubstitute,
        defenderUsedSubstitute: result.defenderUsedSubstitute
      });

      // Trigger ranking update logic (this is usually handled by handleValidateResult)
      handleValidateResult({
        ...challenge,
        pendingResult: {
          set1: `${s1C}-${s1D}`,
          set2: `${s2C}-${s2D}`,
          set3: result.set3Challenger ? `${s3C}-${s3D}` : '',
          winnerId: result.winnerId,
          submittedBy: 'admin',
          submittedAt: new Date().toISOString(),
          challengerUsedSubstitute: result.challengerUsedSubstitute,
          defenderUsedSubstitute: result.defenderUsedSubstitute
        }
      } as any, true);

      toast.success('Resultado registado e ranking atualizado!');
      setShowResultModal(null);
      setResult({ 
        set1Challenger: '', 
        set1Defender: '', 
        set2Challenger: '', 
        set2Defender: '', 
        set3Challenger: '', 
        set3Defender: '', 
        winnerId: '',
        challengerUsedSubstitute: false,
        defenderUsedSubstitute: false
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const { user, profile } = useAuth();

  const notifications = [
    ...teams.filter(t => t.pendingUpdate).map(t => ({ type: 'team_update', data: t, id: `update_${t.id}` })),
    ...challenges.filter(c => c.status === 'disputed').map(c => ({ type: 'dispute', data: c, id: `dispute_${c.id}` })),
    ...challenges.filter(c => c.status === 'pending_validation').map(c => ({ type: 'validation', data: c, id: `validation_${c.id}` }))
  ];

  const handleManualOpenGate = async (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;
    await createPromotionChallenge(team);
  };

  const handleFixRankings = async () => {
    if (!window.confirm('Isto irá reordenar todas as equipas sequencialmente de 1 a N com base na posição atual. Continuar?')) return;
    try {
      const sortedTeams = [...teams].sort((a, b) => a.position - b.position);
      const batch = writeBatch(db);
      sortedTeams.forEach((t, idx) => {
        const newPos = idx + 1;
        batch.update(doc(db, 'teams', t.id), { 
          position: newPos,
          category: getTeamCategory(newPos),
          level: getTeamLevel(newPos)
        });
      });
      await batch.commit();
      toast.success('Ranking corrigido e sequenciado!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'teams');
    }
  };

  const handleManualCloseGate = async (teamId: string) => {
    try {
      await updateDoc(doc(db, 'teams', teamId), { gatesOpen: false });
      toast.success('Portão fechado manualmente!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'teams');
    }
  };

  const handleResolveConflict = async (challenge: Challenge, result: any) => {
    try {
      // Set the chosen result as the pending result and validate it
      await updateDoc(doc(db, 'challenges', challenge.id), {
        pendingResult: {
          ...result,
          set1: result.set1 || '',
          set2: result.set2 || '',
          set3: result.set3 || '',
          winnerId: result.winnerId || '',
          submittedBy: 'admin',
          submittedAt: new Date().toISOString()
        }
      });
      
      // Now call handleValidateResult with the updated challenge
      const updatedChallenge = {
        ...challenge,
        pendingResult: {
          ...result,
          submittedBy: 'admin',
          submittedAt: new Date().toISOString()
        }
      };
      
      handleValidateResult(updatedChallenge, true);
      toast.success('Conflito resolvido!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      let position = teams.length + 1;
      let category = newTeam.realCategory;

      if (!newTeam.isOpeningTournamentEntry) {
        // Find the level below realCategory
        const categories = ['M1', 'M2', 'M3', 'M4', 'M5'];
        const currentIdx = categories.indexOf(newTeam.realCategory);
        const levelBelowIdx = Math.min(categories.length - 1, currentIdx + 1);
        const levelBelow = categories[levelBelowIdx];
        
        // Find the last position of the level below
        const levelBelowTeams = teams.filter(t => t.category === levelBelow);
        if (levelBelowTeams.length > 0) {
          const lastPos = Math.max(...levelBelowTeams.map(t => t.position));
          position = lastPos + 1;
          category = levelBelow;
        } else {
          // If no teams in level below, just put at the end of current level or start of next
          const currentLevelTeams = teams.filter(t => t.category === newTeam.realCategory);
          if (currentLevelTeams.length > 0) {
            position = Math.max(...currentLevelTeams.map(t => t.position)) + 1;
          }
        }

        // Shift everyone from 'position' onwards down
        const teamsToShift = teams.filter(t => t.position >= position);
        const batch = writeBatch(db);
        teamsToShift.forEach(t => {
          batch.update(doc(db, 'teams', t.id), { position: t.position + 1 });
        });
        await batch.commit();
      } else {
        // Standard entry (end of ladder)
        position = teams.length + 1;
        // Auto-assign category based on position for standard entry if needed, 
        // but here we use realCategory as the intended level
        category = newTeam.realCategory;
      }

      const teamData = {
        name: newTeam.name,
        player1: newTeam.player1,
        player2: newTeam.player2,
        points: 0,
        position: position,
        category: getTeamCategory(position),
        initialCategory: newTeam.realCategory,
        level: getTeamLevel(position),
        createdBy: user.uid,
        captainId: user.uid, // The creator is the captain
        createdAt: new Date().toISOString(),
        streak: 0,
        revengeTrumps: 1,
        shieldTrumps: 1,
        leapOfFaithTrumps: 1,
        totalGames: 0,
        wonGames: 0,
        highestPosition: position,
        lowestPosition: position,
        matchHistory: [],
        isLocked: false,
        gatesOpen: false,
        hasKey: false,
        lastActivityAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'teams'), teamData);
      toast.success('Equipa criada com sucesso!');
      setShowAddModal(false);
      setNewTeam({ name: '', player1: '', player2: '', realCategory: 'M3', isOpeningTournamentEntry: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'teams');
    }
  };

  const handleLinkToMe = async (teamId: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { teamId });
      toast.success('Conta associada à equipa com sucesso!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'users');
    }
  };

  const handleApproveUpdate = async (team: Team) => {
    if (!team.pendingUpdate) return;
    try {
      await updateDoc(doc(db, 'teams', team.id), {
        name: team.pendingUpdate.name || team.name || '',
        player1: team.pendingUpdate.player1 || team.player1 || '',
        player2: team.pendingUpdate.player2 || team.player2 || '',
        photoUrl: team.pendingUpdate.photoUrl || team.photoUrl || '',
        pendingUpdate: null
      });
      toast.success('Alterações aprovadas!');
    } catch (error) {
      console.error('Error approving update:', error);
      handleFirestoreError(error, OperationType.UPDATE, 'teams');
    }
  };

  const handleRejectUpdate = async (team: Team) => {
    try {
      await updateDoc(doc(db, 'teams', team.id), {
        pendingUpdate: null
      });
      toast.success('Alterações rejeitadas.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'teams');
    }
  };

  const handleUpdateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeam) return;

    try {
      const oldTeam = teams.find(t => t.id === editingTeam.id);
      if (!oldTeam) return;

      const batch = writeBatch(db);
      const { id, ...data } = editingTeam;

      // Handle position shifting if position changed
      if (data.position !== oldTeam.position) {
        const newPos = data.position;
        const oldPos = oldTeam.position;

        if (newPos < oldPos) {
          // Moving up: shift teams between newPos and oldPos-1 down
          const teamsToShift = teams.filter(t => t.position >= newPos && t.position < oldPos && t.id !== id);
          teamsToShift.forEach(t => {
            batch.update(doc(db, 'teams', t.id), { 
              position: t.position + 1,
              category: getTeamCategory(t.position + 1),
              level: getTeamLevel(t.position + 1)
            });
          });
        } else {
          // Moving down: shift teams between oldPos+1 and newPos up
          const teamsToShift = teams.filter(t => t.position > oldPos && t.position <= newPos && t.id !== id);
          teamsToShift.forEach(t => {
            batch.update(doc(db, 'teams', t.id), { 
              position: t.position - 1,
              category: getTeamCategory(t.position - 1),
              level: getTeamLevel(t.position - 1)
            });
          });
        }
        
        // Update current team's category and level based on new position
        data.category = getTeamCategory(newPos);
        data.level = getTeamLevel(newPos);
      }

      // Sanitize data to remove undefined fields
      const sanitizedData = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );
      batch.update(doc(db, 'teams', id), sanitizedData);
      
      await batch.commit();
      toast.success('Equipa atualizada e ranking ajustado!');
      setEditingTeam(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'teams');
    }
  };

  const handleDeleteTeam = async (id: string) => {
    if (!window.confirm('Tens a certeza que queres apagar esta equipa? Esta ação é irreversível.')) return;
    try {
      await deleteDoc(doc(db, 'teams', id));
      toast.success('Equipa removida!');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'teams');
    }
  };

  const handleUpdateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChallenge) return;

    try {
      const { id, ...data } = editingChallenge;
      
      let finalData = { ...data };
      
      if (editingChallenge.status === 'played') {
        const s1C = parseInt(result.set1Challenger);
        const s1D = parseInt(result.set1Defender);
        const s2C = parseInt(result.set2Challenger);
        const s2D = parseInt(result.set2Defender);
        
        if (!isValidPadelScore(s1C, s1D) || !isValidPadelScore(s2C, s2D)) {
          toast.error('Os resultados dos sets 1 e 2 devem ser válidos.');
          return;
        }

        const s3C = parseInt(result.set3Challenger);
        const s3D = parseInt(result.set3Defender);
        if (result.set3Challenger && result.set3Defender && !isValidPadelScore(s3C, s3D)) {
          toast.error('O resultado do set 3 deve ser válido.');
          return;
        }

        finalData.result = `${s1C}-${s1D}, ${s2C}-${s2D}${result.set3Challenger ? `, ${s3C}-${s3D}` : ''}`;
        finalData.winnerId = result.winnerId;
        finalData.playedAt = finalData.playedAt || new Date().toISOString();
        finalData.challengerUsedSubstitute = result.challengerUsedSubstitute;
        finalData.defenderUsedSubstitute = result.defenderUsedSubstitute;
      }

      await updateDoc(doc(db, 'challenges', id), finalData);
      toast.success('Desafio atualizado!');
      setEditingChallenge(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleConfirmChallengeManually = async (challengeId: string) => {
    try {
      await updateDoc(doc(db, 'challenges', challengeId), { status: 'accepted' });
      toast.success('Desafio confirmado!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleDeleteChallenge = async (id: string) => {
    if (!window.confirm('Tens a certeza que queres apagar este desafio? As equipas serão desbloqueadas.')) return;
    try {
      const challenge = challenges.find(c => c.id === id);
      const batch: Promise<any>[] = [];
      batch.push(setDoc(doc(db, 'challenges', id), { status: 'deleted' }, { merge: true }));
      if (challenge) {
        batch.push(updateDoc(doc(db, 'teams', challenge.challengerId), { isBlocked: false }));
        batch.push(updateDoc(doc(db, 'teams', challenge.defenderId), { isBlocked: false }));
      }
      await Promise.all(batch);
      toast.success('Desafio removido e equipas desbloqueadas!');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'challenges');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8 pb-24 lg:pb-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-display font-black tracking-tight">PAINEL ADMIN</h2>
          <p className="text-zinc-500">Gestão total da liga e sistema.</p>
        </div>
        <div className="flex items-center gap-2">
          {activeSubTab === 'teams' && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
            >
              <Plus size={24} />
            </button>
          )}
        </div>
      </div>

      {/* Sub-tabs Navigation */}
      <div className="flex items-center gap-2 p-1 bg-zinc-900/50 rounded-2xl border border-zinc-800 overflow-x-auto no-scrollbar">
        {[
          { id: 'home', label: 'Home', icon: LayoutDashboard, count: notifications.length },
          { id: 'teams', label: 'Equipas', icon: Users, count: 0 },
          { id: 'challenges', label: 'Desafios', icon: Swords, count: challenges.filter(c => c.status === 'pending' || c.status === 'accepted').length },
          { id: 'gates', label: 'Portões', icon: DoorOpen, count: teams.filter(t => t.gatesOpen).length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all shrink-0 ${
              activeSubTab === tab.id 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
                : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
            {tab.count > 0 && (
              <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[8px] ${
                activeSubTab === tab.id ? 'bg-white text-emerald-600' : 'bg-emerald-600 text-white'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Home / Dashboard Tab */}
      {activeSubTab === 'home' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="glass p-6 rounded-3xl border-zinc-800 text-center">
              <p className="text-3xl font-display font-black text-white">{teams.length}</p>
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-1">Total Equipas</p>
            </div>
            <div className="glass p-6 rounded-3xl border-zinc-800 text-center">
              <p className="text-3xl font-display font-black text-white">{challenges.filter(c => c.status === 'played').length}</p>
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-1">Jogos Realizados</p>
            </div>
            <div className="glass p-6 rounded-3xl border-zinc-800 text-center">
              <p className="text-3xl font-display font-black text-white">{challenges.filter(c => c.status === 'pending' || c.status === 'accepted').length}</p>
              <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mt-1">Desafios Ativos</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 px-2">
              <Bell size={18} className="text-amber-500" />
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Notificações e Intervenções</h3>
            </div>

            {notifications.length === 0 ? (
              <div className="glass p-12 rounded-3xl border-zinc-800 text-center space-y-4">
                <div className="w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} className="text-emerald-500" />
                </div>
                <p className="text-zinc-500 font-medium">Tudo em ordem! Não há situações pendentes.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {notifications.map(notif => {
                  if (notif.type === 'team_update') {
                    const team = notif.data as Team;
                    return (
                      <div key={notif.id} className="glass p-6 rounded-3xl border-amber-500/20 bg-amber-500/5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users size={16} className="text-amber-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Alteração de Perfil</span>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-bold">{new Date(team.pendingUpdate!.submittedAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <h4 className="font-bold text-white">{team.name}</h4>
                            <p className="text-xs text-zinc-500 mt-1">
                              Novo: {team.pendingUpdate!.name} ({team.pendingUpdate!.player1} & {team.pendingUpdate!.player2})
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleApproveUpdate(team)} className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 transition-all">Aprovar</button>
                            <button onClick={() => handleRejectUpdate(team)} className="px-4 py-2 bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500/20 transition-all">Rejeitar</button>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (notif.type === 'dispute') {
                    const challenge = notif.data as Challenge;
                    return (
                      <div key={notif.id} className="glass p-6 rounded-3xl border-red-500/20 bg-red-500/5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <AlertTriangle size={16} className="text-red-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-red-500">Desafio Contestado</span>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-bold">{new Date(challenge.disputedAt!).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <h4 className="font-bold text-white">{challenge.defenderName} vs {challenge.challengerName}</h4>
                          <p className="text-xs text-zinc-400 mt-2 bg-black/20 p-3 rounded-xl italic">"{challenge.disputeReason}"</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setActiveSubTab('challenges')}
                            className="w-full py-3 bg-zinc-800 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-700 transition-all"
                          >
                            Ver Detalhes do Desafio
                          </button>
                        </div>
                      </div>
                    );
                  }

                  if (notif.type === 'validation') {
                    const challenge = notif.data as Challenge;
                    return (
                      <div key={notif.id} className="glass p-6 rounded-3xl border-orange-500/20 bg-orange-500/5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Trophy size={16} className="text-orange-500" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-orange-500">Validação de Resultado</span>
                          </div>
                          <p className="text-[10px] text-zinc-500 font-bold">Pendente</p>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <h4 className="font-bold text-white">{challenge.defenderName} vs {challenge.challengerName}</h4>
                            <p className="text-xl font-display font-black text-white mt-1">
                              {challenge.pendingResult?.set1}, {challenge.pendingResult?.set2}{challenge.pendingResult?.set3 ? `, ${challenge.pendingResult.set3}` : ''}
                            </p>
                          </div>
                          <button 
                            onClick={() => handleValidateResult(challenge, true)}
                            className="px-6 py-3 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20"
                          >
                            Validar Agora
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass p-6 rounded-3xl border-emerald-500/20 bg-emerald-500/5 flex items-center justify-between">
              <div>
                <h4 className="text-white font-bold">Corrigir Ranking</h4>
                <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-black">Resolve duplicados e sequencia 1-N</p>
              </div>
              <button onClick={handleFixRankings} className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all shadow-lg shadow-emerald-600/20">
                <Settings size={20} />
              </button>
            </div>
            <div className="glass p-6 rounded-3xl border-zinc-800 flex items-center justify-between">
              <div>
                <h4 className="text-white font-bold">Nova Equipa</h4>
                <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-black">Adicionar manualmente à liga</p>
              </div>
              <button onClick={() => setShowAddModal(true)} className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-all">
                <Plus size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teams Management Tab */}
      {activeSubTab === 'teams' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-2">
            <Users size={18} className="text-emerald-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Gestão de Equipas</h3>
          </div>
          <div className="grid gap-4">
            {teams.sort((a, b) => a.position - b.position).map(team => (
              <div 
                key={team.id} 
                onClick={() => setEditingTeam(team)}
                className="glass p-6 rounded-3xl border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer hover:border-emerald-500/30 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-800 group-hover:bg-emerald-500 group-hover:text-black flex items-center justify-center text-white font-black text-xl shrink-0 transition-all">
                    {team.position}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg">{team.name}</h4>
                    <p className="text-sm text-zinc-500">{team.player1} & {team.player2} • {team.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={(e) => { e.stopPropagation(); handleLinkToMe(team.id); }} className="p-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl transition-all opacity-0 group-hover:opacity-100" title="Associar a mim"><User size={18} /></button>
                  <div className="p-3 text-zinc-600 group-hover:text-emerald-500 transition-colors">
                    <ChevronRight size={20} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Challenges Management Tab */}
      {activeSubTab === 'challenges' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-2">
            <Swords size={18} className="text-orange-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Gestão de Desafios</h3>
          </div>
          <div className="grid gap-4">
            {challenges.filter(c => c.status !== 'deleted').map(challenge => (
              <div key={challenge.id} className={`glass p-6 rounded-3xl space-y-4 relative overflow-hidden ${
                challenge.isPromotionMatch 
                  ? 'border-emerald-500/50 bg-emerald-500/5 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                  : 'border-zinc-800'
              }`}>
                {challenge.isPromotionMatch && (
                  <div className="absolute top-0 right-0">
                    <div className="bg-emerald-500 text-black text-[7px] font-black px-3 py-1 rounded-bl-xl uppercase tracking-widest flex items-center gap-1">
                      <Zap size={8} fill="currentColor" /> Confronto de Nível
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                    challenge.status === 'pending' ? 'bg-amber-500/10 text-amber-500' :
                    challenge.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-500' :
                    challenge.status === 'disputed' ? 'bg-red-500/10 text-red-500' :
                    'bg-zinc-800 text-zinc-500'
                  }`}>
                    {challenge.status}
                  </span>
                  <p className="text-xs text-zinc-500">{new Date(challenge.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 text-center">
                    <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-1">Defensor</p>
                    <p className="font-bold text-white">{challenge.defenderName}</p>
                  </div>
                  <div className="text-zinc-700 font-black italic">VS</div>
                  <div className="flex-1 text-center">
                    <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-1">Atacante</p>
                    <p className="font-bold text-white">{challenge.challengerName}</p>
                  </div>
                </div>
                
                {challenge.status === 'disputed' && (
                  <div className="bg-red-500/10 p-4 rounded-2xl border border-red-500/20">
                    <p className="text-[10px] text-red-500 uppercase font-black tracking-widest mb-2">Motivo da Contestação</p>
                    <p className="text-sm text-zinc-300 italic">"{challenge.disputeReason}"</p>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <button onClick={() => setEditingChallenge(challenge)} className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all">Editar</button>
                  {challenge.status === 'accepted' && (
                    <button onClick={() => setShowResultModal(challenge)} className="flex-1 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20">Resultado</button>
                  )}
                  {challenge.status === 'pending' && (
                    <button onClick={() => handleConfirmChallengeManually(challenge.id)} className="flex-1 py-3 bg-emerald-600/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-600/20 transition-all">Confirmar</button>
                  )}
                  <button onClick={() => handleDeleteChallenge(challenge.id)} className="flex-1 py-3 bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500/20 transition-all">Apagar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gates Management Tab */}
      {activeSubTab === 'gates' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 px-2">
            <DoorOpen size={18} className="text-emerald-500" />
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Gestão de Portões</h3>
          </div>
          
          <div className="grid gap-4">
            {[
              { from: 'M3', to: 'M2', label: 'Portão Nível 3 para o Nível 2' },
              { from: 'M4', to: 'M3', label: 'Portão Nível 4 para o Nível 3' },
              { from: 'M5', to: 'M4', label: 'Portão Nível 5 para o Nível 4' }
            ].map(gate => {
              const guardian = teams.filter(t => t.category === gate.from).sort((a, b) => a.position - b.position)[0];
              
              return (
                <div key={gate.from} className={`glass p-6 rounded-3xl border-zinc-800 flex items-center justify-between gap-6 ${guardian?.gatesOpen ? 'ring-1 ring-emerald-500/30 bg-emerald-500/5' : ''}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl shrink-0 ${guardian?.gatesOpen ? 'bg-emerald-500 shadow-lg shadow-emerald-500/20' : 'bg-zinc-800'}`}>
                      {guardian?.gatesOpen ? <DoorOpen size={24} /> : <DoorClosed size={24} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-lg">{gate.label}</h4>
                      <p className="text-sm text-zinc-500">
                        {guardian ? `Guardião: ${guardian.name}` : 'Sem guardião definido'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {guardian && (
                      guardian.gatesOpen ? (
                        <button 
                          onClick={() => handleManualCloseGate(guardian.id)}
                          className="px-6 py-3 bg-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-red-500/20 transition-all"
                        >
                          Fechar Portão
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleManualOpenGate(guardian.id)}
                          className="px-6 py-3 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20"
                        >
                          Abrir Portão
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Result Entry Modal for Admin */}
      <AnimatePresence>
        {showResultModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-lg w-full glass p-8 rounded-[2.5rem] card-shadow"
            >
              <h3 className="text-2xl font-display font-black mb-6 uppercase">Introduzir Resultado (Admin)</h3>
              <form onSubmit={handleSubmitResult} className="space-y-8">
                <div className="grid grid-cols-4 gap-4 items-end">
                  <div className="col-span-1" />
                  <div className="text-center"><p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">1º Set</p></div>
                  <div className="text-center"><p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">2º Set</p></div>
                  <div className="text-center"><p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">3º Set</p></div>

                  {/* Team 1 Row */}
                  <div className="text-right pr-2">
                    <p className="text-[10px] font-black text-emerald-500 uppercase truncate">{teams.find(t => t.id === showResultModal.challengerId)?.name || 'Atacante'}</p>
                  </div>
                  <input 
                    ref={inputRefs.set1C}
                    required 
                    value={result.set1Challenger} 
                    onChange={e => handleResultInput('set1Challenger', e.target.value, inputRefs.set1D)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set2C}
                    required 
                    value={result.set2Challenger} 
                    onChange={e => handleResultInput('set2Challenger', e.target.value, inputRefs.set2D)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set3C}
                    value={result.set3Challenger} 
                    onChange={e => handleResultInput('set3Challenger', e.target.value, inputRefs.set3D)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />

                  {/* Team 2 Row */}
                  <div className="text-right pr-2">
                    <p className="text-[10px] font-black text-zinc-500 uppercase truncate">
                      {teams.find(t => t.id === showResultModal.defenderId)?.name || 'Defensor'}
                    </p>
                  </div>
                  <input 
                    ref={inputRefs.set1D}
                    required 
                    value={result.set1Defender} 
                    onChange={e => handleResultInput('set1Defender', e.target.value, inputRefs.set2C)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set2D}
                    required 
                    value={result.set2Defender} 
                    onChange={e => handleResultInput('set2Defender', e.target.value, inputRefs.set3C)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                  <input 
                    ref={inputRefs.set3D}
                    value={result.set3Defender} 
                    onChange={e => handleResultInput('set3Defender', e.target.value)} 
                    className="bg-zinc-800/50 border border-zinc-700 rounded-xl py-4 text-center text-xl font-black text-white" 
                    placeholder="0" 
                  />
                </div>

                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4 text-center">Opções de Jogo</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      type="button"
                      onClick={() => setResult(prev => ({ ...prev, challengerUsedSubstitute: !prev.challengerUsedSubstitute }))}
                      className={`py-3 rounded-xl font-bold text-[8px] uppercase tracking-widest border transition-all ${result.challengerUsedSubstitute ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                    >
                      {teams.find(t => t.id === showResultModal.challengerId)?.name} Usou Substituto
                    </button>
                    <button 
                      type="button"
                      onClick={() => setResult(prev => ({ ...prev, defenderUsedSubstitute: !prev.defenderUsedSubstitute }))}
                      className={`py-3 rounded-xl font-bold text-[8px] uppercase tracking-widest border transition-all ${result.defenderUsedSubstitute ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                    >
                      {teams.find(t => t.id === showResultModal.defenderId)?.name} Usou Substituto
                    </button>
                  </div>
                  <p className="text-[8px] text-zinc-600 mt-3 text-center italic">* Vitórias com substituto garantem apenas 50% dos pontos (5 pts).</p>
                </div>

                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 text-center">
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Vencedor Detectado</p>
                  {result.winnerId ? (
                    <div className="flex items-center justify-center gap-3">
                      <Trophy className="text-amber-400" size={24} />
                      <p className="text-xl font-display font-black text-white">
                        {teams.find(t => t.id === result.winnerId)?.name}
                      </p>
                    </div>
                  ) : (
                    <p className="text-zinc-600 italic text-sm">Preenche os resultados para determinar o vencedor</p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowResultModal(null)} className="flex-1 py-4 bg-zinc-800 text-white font-bold rounded-2xl">Cancelar</button>
                  <button type="submit" disabled={!result.winnerId} className="flex-1 py-4 bg-emerald-600 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20">Confirmar e Validar</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Challenge Modal */}
      <AnimatePresence>
        {editingChallenge && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full glass p-8 rounded-[2.5rem] card-shadow"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-display font-black uppercase">Editar Desafio</h3>
                <button onClick={() => setEditingChallenge(null)} className="p-2 text-zinc-500 hover:text-white transition-colors">
                  <XCircle size={24} />
                </button>
              </div>

              <form onSubmit={handleUpdateChallenge} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Status</label>
                  <select 
                    value={editingChallenge.status} 
                    onChange={e => setEditingChallenge({...editingChallenge, status: e.target.value as any})}
                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none"
                  >
                    <option value="pending">Pendente</option>
                    <option value="accepted">Aceite</option>
                    <option value="disputed">Contestado</option>
                    <option value="played">Jogado</option>
                    <option value="conflict">Conflito</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Data</label>
                    <input 
                      type="date" 
                      value={editingChallenge.matchDate || ''} 
                      onChange={e => setEditingChallenge({...editingChallenge, matchDate: e.target.value})}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Hora</label>
                    <input 
                      type="time" 
                      value={editingChallenge.matchTime || ''} 
                      onChange={e => setEditingChallenge({...editingChallenge, matchTime: e.target.value})}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Local</label>
                  <input 
                    type="text" 
                    value={editingChallenge.matchCourt || ''} 
                    onChange={e => setEditingChallenge({...editingChallenge, matchCourt: e.target.value})}
                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white"
                  />
                </div>
                {editingChallenge.status === 'played' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-4 gap-3 items-end">
                      <div className="col-span-1" />
                      <div className="text-center"><p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">S1</p></div>
                      <div className="text-center"><p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">S2</p></div>
                      <div className="text-center"><p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">S3</p></div>

                      {/* Challenger Row */}
                      <div className="text-right pr-1">
                        <p className="text-[8px] font-black text-emerald-500 uppercase truncate">{editingChallenge.challengerName}</p>
                      </div>
                      <input 
                        required 
                        value={result.set1Challenger} 
                        onChange={e => handleResultInput('set1Challenger', e.target.value, inputRefs.set1D)} 
                        className="bg-zinc-800/50 border border-zinc-700 rounded-lg py-2 text-center text-lg font-black text-white" 
                        placeholder="0" 
                      />
                      <input 
                        required 
                        value={result.set2Challenger} 
                        onChange={e => handleResultInput('set2Challenger', e.target.value, inputRefs.set2D)} 
                        className="bg-zinc-800/50 border border-zinc-700 rounded-lg py-2 text-center text-lg font-black text-white" 
                        placeholder="0" 
                      />
                      <input 
                        value={result.set3Challenger} 
                        onChange={e => handleResultInput('set3Challenger', e.target.value, inputRefs.set3D)} 
                        className="bg-zinc-800/50 border border-zinc-700 rounded-lg py-2 text-center text-lg font-black text-white" 
                        placeholder="0" 
                      />

                      {/* Defender Row */}
                      <div className="text-right pr-1">
                        <p className="text-[8px] font-black text-zinc-500 uppercase truncate">{editingChallenge.defenderName}</p>
                      </div>
                      <input 
                        ref={inputRefs.set1D}
                        required 
                        value={result.set1Defender} 
                        onChange={e => handleResultInput('set1Defender', e.target.value, inputRefs.set2C)} 
                        className="bg-zinc-800/50 border border-zinc-700 rounded-lg py-2 text-center text-lg font-black text-white" 
                        placeholder="0" 
                      />
                      <input 
                        ref={inputRefs.set2D}
                        required 
                        value={result.set2Defender} 
                        onChange={e => handleResultInput('set2Defender', e.target.value, inputRefs.set3C)} 
                        className="bg-zinc-800/50 border border-zinc-700 rounded-lg py-2 text-center text-lg font-black text-white" 
                        placeholder="0" 
                      />
                      <input 
                        ref={inputRefs.set3D}
                        value={result.set3Defender} 
                        onChange={e => handleResultInput('set3Defender', e.target.value)} 
                        className="bg-zinc-800/50 border border-zinc-700 rounded-lg py-2 text-center text-lg font-black text-white" 
                        placeholder="0" 
                      />
                    </div>

                    <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50">
                      <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-3 text-center">Opções de Jogo</p>
                      <div className="grid grid-cols-2 gap-3">
                        <button 
                          type="button"
                          onClick={() => setResult(prev => ({ ...prev, challengerUsedSubstitute: !prev.challengerUsedSubstitute }))}
                          className={`py-2 rounded-lg font-bold text-[7px] uppercase tracking-widest border transition-all ${result.challengerUsedSubstitute ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                        >
                          {editingChallenge.challengerName} Substituto
                        </button>
                        <button 
                          type="button"
                          onClick={() => setResult(prev => ({ ...prev, defenderUsedSubstitute: !prev.defenderUsedSubstitute }))}
                          className={`py-2 rounded-lg font-bold text-[7px] uppercase tracking-widest border transition-all ${result.defenderUsedSubstitute ? 'bg-amber-500/10 border-amber-500/50 text-amber-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                        >
                          {editingChallenge.defenderName} Substituto
                        </button>
                      </div>
                    </div>

                    <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800/50 text-center">
                      <p className="text-[8px] font-black text-zinc-500 uppercase tracking-widest mb-1">Vencedor</p>
                      {result.winnerId ? (
                        <p className="text-sm font-black text-white uppercase">
                          {result.winnerId === editingChallenge.challengerId ? editingChallenge.challengerName : editingChallenge.defenderName}
                        </p>
                      ) : (
                        <p className="text-zinc-600 italic text-[10px]">Pendente</p>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setEditingChallenge(null)} className="flex-1 py-4 bg-zinc-800 text-white font-bold rounded-2xl">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20">Guardar</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Team Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full glass p-8 rounded-[2.5rem] card-shadow"
            >
              <h3 className="text-2xl font-display font-black mb-6 uppercase">Nova Equipa</h3>
              <form onSubmit={handleCreateTeam} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Nome da Dupla</label>
                  <input 
                    required
                    value={newTeam.name}
                    onChange={e => setNewTeam({...newTeam, name: e.target.value})}
                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="Ex: Os Galácticos"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Jogador 1</label>
                    <input 
                      required
                      value={newTeam.player1}
                      onChange={e => setNewTeam({...newTeam, player1: e.target.value})}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Jogador 2</label>
                    <input 
                      required
                      value={newTeam.player2}
                      onChange={e => setNewTeam({...newTeam, player2: e.target.value})}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Nível Real</label>
                    <select 
                      value={newTeam.realCategory}
                      onChange={e => setNewTeam({...newTeam, realCategory: e.target.value})}
                      className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none"
                    >
                      <option value="M1">M1 (Ouro)</option>
                      <option value="M2">M2</option>
                      <option value="M3">M3</option>
                      <option value="M4">M4</option>
                      <option value="M5">M5</option>
                    </select>
                  </div>
                  <div className="flex flex-col justify-end">
                    <button 
                      type="button"
                      onClick={() => setNewTeam({...newTeam, isOpeningTournamentEntry: !newTeam.isOpeningTournamentEntry})}
                      className={`w-full py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest border transition-all ${newTeam.isOpeningTournamentEntry ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}
                    >
                      {newTeam.isOpeningTournamentEntry ? 'Entrada via Torneio' : 'Entrada Tardia'}
                    </button>
                  </div>
                </div>
                {!newTeam.isOpeningTournamentEntry && (
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
                    <p className="text-[9px] text-amber-500 font-bold leading-tight">
                      * Entrada Tardia: A equipa entrará na última posição do nível abaixo ao seu nível real (ex: M2 entra no fim do M3).
                    </p>
                  </div>
                )}
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-2xl transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-600/20"
                  >
                    Criar Equipa
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Team Modal */}
      <AnimatePresence>
        {editingTeam && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-2xl w-full glass p-8 rounded-[2.5rem] card-shadow max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-display font-black uppercase">Editar Equipa</h3>
                <button onClick={() => setEditingTeam(null)} className="p-2 text-zinc-500 hover:text-white transition-colors">
                  <XCircle size={24} />
                </button>
              </div>

              <form onSubmit={handleUpdateTeam} className="space-y-6">
                <div className="flex justify-end">
                  <button 
                    type="button"
                    onClick={() => handleDeleteTeam(editingTeam.id)}
                    className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center gap-2"
                  >
                    <XCircle size={14} /> Eliminar Equipa
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Informação Geral</h4>
                    <div>
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Nome da Equipa</label>
                      <input value={editingTeam.name || ''} onChange={e => setEditingTeam({...editingTeam, name: e.target.value})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Jogador 1</label>
                        <input value={editingTeam.player1 || ''} onChange={e => setEditingTeam({...editingTeam, player1: e.target.value})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Jogador 2</label>
                        <input value={editingTeam.player2 || ''} onChange={e => setEditingTeam({...editingTeam, player2: e.target.value})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Foto URL</label>
                      <div className="flex gap-2">
                        <input value={editingTeam.photoUrl || ''} onChange={e => setEditingTeam({...editingTeam, photoUrl: e.target.value})} className="flex-1 bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                        <label className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl cursor-pointer transition-all flex items-center justify-center shrink-0">
                          <Camera size={20} />
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (file.size > 500000) {
                                  toast.error('Imagem muito grande! Máximo 500KB.');
                                  return;
                                }
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setEditingTeam({...editingTeam, photoUrl: reader.result as string});
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Tag Inicial (Origem)</label>
                        <input value={editingTeam.initialCategory || ''} onChange={e => setEditingTeam({...editingTeam, initialCategory: e.target.value})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Categoria Atual (Auto)</label>
                        <input value={editingTeam.category || ''} readOnly className="w-full bg-zinc-800/30 border border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-500 cursor-not-allowed" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Nível Atual (Auto)</label>
                        <input type="number" value={editingTeam.level || 1} readOnly className="w-full bg-zinc-800/30 border border-zinc-700/50 rounded-xl px-4 py-3 text-zinc-500 cursor-not-allowed" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Pontos</label>
                        <input type="number" value={editingTeam.points || 0} onChange={e => setEditingTeam({...editingTeam, points: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Posição Atual (Ajusta Ranking)</label>
                      <input type="number" value={editingTeam.position || 0} onChange={e => setEditingTeam({...editingTeam, position: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-emerald-500/30 rounded-xl px-4 py-3 text-white ring-2 ring-emerald-500/10" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Melhor Posição</label>
                        <input type="number" value={editingTeam.highestPosition || 0} onChange={e => setEditingTeam({...editingTeam, highestPosition: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Pior Posição</label>
                        <input type="number" value={editingTeam.lowestPosition || 0} onChange={e => setEditingTeam({...editingTeam, lowestPosition: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em]">Estatísticas & Trunfos</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Total Jogos</label>
                        <input type="number" value={editingTeam.totalGames || 0} onChange={e => setEditingTeam({...editingTeam, totalGames: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Vitórias</label>
                        <input type="number" value={editingTeam.wonGames || 0} onChange={e => setEditingTeam({...editingTeam, wonGames: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Streak</label>
                        <input type="number" value={editingTeam.streak || 0} onChange={e => setEditingTeam({...editingTeam, streak: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Desforras</label>
                        <input type="number" value={editingTeam.revengeTrumps || 0} onChange={e => setEditingTeam({...editingTeam, revengeTrumps: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Escudos</label>
                        <input type="number" value={editingTeam.shieldTrumps || 0} onChange={e => setEditingTeam({...editingTeam, shieldTrumps: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                      <div>
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2 block">Salto de Fé</label>
                        <input type="number" value={editingTeam.leapOfFaithTrumps || 0} onChange={e => setEditingTeam({...editingTeam, leapOfFaithTrumps: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Chave</label>
                        <button 
                          type="button"
                          onClick={() => setEditingTeam({...editingTeam, hasKey: !editingTeam.hasKey})}
                          className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${editingTeam.hasKey ? 'bg-amber-500/10 text-amber-500' : 'bg-zinc-800 text-zinc-500'}`}
                        >
                          <Key size={18} />
                          {editingTeam.hasKey ? 'Com Chave' : 'Sem Chave'}
                        </button>
                      </div>
                      <div className="flex flex-col gap-2">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Underdog Wins</label>
                        <input type="number" value={editingTeam.underdogWins || 0} onChange={e => setEditingTeam({...editingTeam, underdogWins: parseInt(e.target.value)})} className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl px-4 py-3 text-white" />
                      </div>
                    </div>
                    <div className="flex items-center gap-4 pt-4">
                      <div className="flex-1 flex flex-col gap-2">
                        <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest block">Estado</label>
                        <button 
                          type="button"
                          onClick={() => setEditingTeam({...editingTeam, isLocked: !editingTeam.isLocked})}
                          className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${editingTeam.isLocked ? 'bg-red-500/10 text-red-500' : 'bg-zinc-800 text-zinc-500'}`}
                        >
                          {editingTeam.isLocked ? <Lock size={18} /> : <Unlock size={18} />}
                          {editingTeam.isLocked ? 'Bloqueado' : 'Livre'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-8">
                  <button type="button" onClick={() => setEditingTeam(null)} className="flex-1 py-4 bg-zinc-800 text-white font-bold rounded-2xl">Cancelar</button>
                  <button type="submit" className="flex-1 py-4 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20">Guardar Alterações</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const isTeamShielded = (team: Team, allTeams: Team[]) => {
  if (!team.shieldActive || !team.shieldActivatedAt) return false;
  
  const { isGuardian, isLast, isChampion } = getTeamStatusInLevel(team, allTeams);
  if (isGuardian || isLast || isChampion) return false;

  const now = Date.now();
  const activatedAt = new Date(team.shieldActivatedAt).getTime();
  const elapsed = (now - activatedAt) / 1000;
  const remaining = (team.shieldTimeRemaining || 0) - elapsed;
  return remaining > 0;
};

const getShieldTimeRemaining = (team: Team) => {
  if (!team.shieldActive || !team.shieldActivatedAt) return team.shieldTimeRemaining || 0;
  const now = Date.now();
  const activatedAt = new Date(team.shieldActivatedAt).getTime();
  const elapsed = (now - activatedAt) / 1000;
  const remaining = (team.shieldTimeRemaining || 0) - elapsed;
  return Math.max(0, remaining);
};

const getTeamStatusInLevel = (team: Team, allTeams: Team[]) => {
  const catTeams = allTeams.filter(t => t.category === team.category).sort((a, b) => a.position - b.position);
  const isGuardian = (team.category === 'M3' || team.category === 'M4' || team.category === 'M5') && catTeams[0]?.id === team.id;
  const isLast = catTeams[catTeams.length - 1]?.id === team.id;
  const isChampion = team.position === 1;
  return { isGuardian, isLast, isChampion };
};

const MainApp = () => {
  const { user, loading: authLoading, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [easterEggClicks, setEasterEggClicks] = useState(0);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'challenges'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChallenges(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Challenge)));
    });

    const qTeams = query(collection(db, 'teams'), orderBy('position', 'asc'));
    const unsubscribeTeams = onSnapshot(qTeams, (snapshot) => {
      setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team)));
      setLoading(false);
    });

    return () => {
      unsubscribe();
      unsubscribeTeams();
    };
  }, [user]);

  const createPromotionChallenge = async (challenger: Team) => {
    const categories = ['M1', 'M2', 'M3', 'M4', 'M5'];
    const catIdx = categories.indexOf(challenger.category);
    if (catIdx <= 0) return;
    
    const tierAbove = categories[catIdx - 1];
    const catAboveTeams = teams.filter(t => t.category === tierAbove);
    const defender = catAboveTeams.sort((a, b) => b.position - a.position)[0];
    
    if (!defender) return;

    try {
      await addDoc(collection(db, 'challenges'), {
        challengerId: challenger.id,
        defenderId: defender.id,
        challengerName: challenger.name,
        defenderName: defender.name,
        status: 'accepted',
        createdAt: new Date().toISOString(),
        isPromotionMatch: true
      });

      await updateDoc(doc(db, 'teams', challenger.id), { 
        gatesOpen: true,
        hasKey: false,
        isBlocked: true,
        lastActivityAt: new Date().toISOString()
      });

      await updateDoc(doc(db, 'teams', defender.id), { 
        isBlocked: true,
        lastActivityAt: new Date().toISOString()
      });

      toast.success('Portão aberto! O desafio de subida foi lançado.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'challenges');
    }
  };

  const handleValidateResult = async (challenge: Challenge, agreed: boolean, onDisagree?: () => void) => {
    if (!agreed) {
      // If disagreed, we store the current pendingResult in disputedResults
      // and check if we should enter conflict mode
      const currentDisputed = challenge.disputedResults || [];
      const alreadyDisputedByMe = currentDisputed.some(r => r.teamId === profile?.teamId);
      
      try {
        const newDisputed = [
          ...currentDisputed,
          {
            teamId: challenge.pendingResult!.submittedBy || '',
            set1: challenge.pendingResult!.set1 || '',
            set2: challenge.pendingResult!.set2 || '',
            set3: challenge.pendingResult!.set3 || '',
            winnerId: challenge.pendingResult!.winnerId || '',
            timestamp: challenge.pendingResult!.submittedAt || new Date().toISOString()
          }
        ];

        if (alreadyDisputedByMe) {
          // Conflict! Both teams have submitted and rejected each other's results
          await updateDoc(doc(db, 'challenges', challenge.id), {
            status: 'conflict',
            disputedResults: newDisputed
          });
          toast.error('Conflito registado! O administrador irá resolver a questão.');
        } else {
          // Otherwise, just move the current pendingResult to disputedResults and let the user submit theirs
          await updateDoc(doc(db, 'challenges', challenge.id), {
            disputedResults: newDisputed
          });
          if (onDisagree) onDisagree();
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, 'challenges');
      }
      return;
    }

    const challenger = teams.find(t => t.id === challenge.challengerId);
    const defender = teams.find(t => t.id === challenge.defenderId);
    if (!challenger || !defender || !challenge.pendingResult) return;

    const score = `${challenge.pendingResult.set1}${challenge.pendingResult.set2 ? ', ' + challenge.pendingResult.set2 : ''}${challenge.pendingResult.set3 ? ', ' + challenge.pendingResult.set3 : ''}`;
    const challengerWon = challenge.pendingResult.winnerId === challenger.id;

    try {
      const batch: Promise<any>[] = [];
      
      // Update Challenge
      batch.push(updateDoc(doc(db, 'challenges', challenge.id), { 
        status: 'played',
        result: score,
        winnerId: challenge.pendingResult.winnerId
      }));

      // Unblock teams
      batch.push(updateDoc(doc(db, 'teams', challenger.id), { isBlocked: false }));
      batch.push(updateDoc(doc(db, 'teams', defender.id), { isBlocked: false }));

      if (challengerWon) {
        // Winner gets priority
        batch.push(updateDoc(doc(db, 'teams', challenger.id), { 
          hasPriority: true, 
          lastActivityAt: new Date().toISOString(),
          lastMatchEffect: 'up'
        }));
        batch.push(updateDoc(doc(db, 'teams', defender.id), { 
          hasPriority: false, 
          lastActivityAt: new Date().toISOString(),
          lastMatchEffect: 'down'
        }));

        // Underdog logic
        let challengerPointsBonus = 10;
        let defenderPointsBonus = 0;

        // Substitute penalty
        if (challenge.pendingResult.challengerUsedSubstitute) {
          challengerPointsBonus = 5; // Half points for win with substitute
        }
        
        if (challenge.isUnderdog) {
          // Increment voted count for whichever team was underdog
          if (challenge.isUnderdog === challenger.id) {
            batch.push(updateDoc(doc(db, 'teams', challenger.id), { 
              underdogVotedCount: increment(1),
              underdogWins: increment(1)
            }));
            challengerPointsBonus += 1;
            defenderPointsBonus -= 1;
          } else if (challenge.isUnderdog === defender.id) {
            batch.push(updateDoc(doc(db, 'teams', defender.id), { 
              underdogVotedCount: increment(1)
            }));
          }
        }

        const isGateChallenge = challenger.category !== defender.category;
        const newChallengerPos = defender.position;
        const newDefenderPos = challenger.position;

        if (isGateChallenge) {
          batch.push(updateDoc(doc(db, 'teams', challenger.id), {
            position: newChallengerPos,
            category: getTeamCategory(newChallengerPos),
            level: getTeamLevel(newChallengerPos),
            gatesOpen: false,
            hasKey: false, // Key used
            lastDefendedAt: new Date().toISOString(),
            streak: (challenger.streak || 0) + 1,
            points: (challenger.points || 0) + challengerPointsBonus,
            totalGames: increment(1),
            wonGames: increment(1),
            highestPosition: Math.min(challenger.highestPosition || 999, newChallengerPos),
            lowestPosition: Math.max(challenger.lowestPosition || 0, newChallengerPos),
            matchHistory: [{ opponentName: defender.name, result: score, date: new Date().toISOString(), wasWinner: true }, ...(challenger.matchHistory || [])]
          }));
          batch.push(updateDoc(doc(db, 'teams', defender.id), {
            position: newDefenderPos,
            category: getTeamCategory(newDefenderPos),
            level: getTeamLevel(newDefenderPos),
            streak: 0,
            points: Math.max(0, (defender.points || 0) + defenderPointsBonus),
            totalGames: increment(1),
            highestPosition: Math.min(defender.highestPosition || 999, newDefenderPos),
            lowestPosition: Math.max(defender.lowestPosition || 0, newDefenderPos),
            matchHistory: [{ opponentName: challenger.name, result: score, date: new Date().toISOString(), wasWinner: false }, ...(defender.matchHistory || [])]
          }));
        } else {
          batch.push(updateDoc(doc(db, 'teams', challenger.id), {
            position: newChallengerPos,
            category: getTeamCategory(newChallengerPos),
            level: getTeamLevel(newChallengerPos),
            streak: (challenger.streak || 0) + 1,
            points: (challenger.points || 0) + challengerPointsBonus,
            totalGames: increment(1),
            wonGames: increment(1),
            highestPosition: Math.min(challenger.highestPosition || 999, newChallengerPos),
            lowestPosition: Math.max(challenger.lowestPosition || 0, newChallengerPos),
            matchHistory: [{ opponentName: defender.name, result: score, date: new Date().toISOString(), wasWinner: true }, ...(challenger.matchHistory || [])]
          }));
          batch.push(updateDoc(doc(db, 'teams', defender.id), {
            position: newDefenderPos,
            category: getTeamCategory(newDefenderPos),
            level: getTeamLevel(newDefenderPos),
            streak: 0,
            points: Math.max(0, (defender.points || 0) + defenderPointsBonus),
            totalGames: increment(1),
            highestPosition: Math.min(defender.highestPosition || 999, newDefenderPos),
            lowestPosition: Math.max(defender.lowestPosition || 0, newDefenderPos),
            matchHistory: [{ opponentName: challenger.name, result: score, date: new Date().toISOString(), wasWinner: false }, ...(defender.matchHistory || [])]
          }));
        }

        // Win streak reward (5 wins)
        if ((challenger.streak + 1) % 5 === 0) {
          batch.push(updateDoc(doc(db, 'teams', challenger.id), {
            revengeTrumps: increment(1),
            'trumpsEarnedBreakdown.winStreak': increment(1)
          }));
          toast.success(`A equipa ${challenger.name} ganhou um Trunfo por 5 vitórias consecutivas!`);
        }

        // Monthly games reward (10 games)
        if ((challenger.monthlyMatches + 1) % 10 === 0) {
          batch.push(updateDoc(doc(db, 'teams', challenger.id), {
            shieldTrumps: increment(1),
            'trumpsEarnedBreakdown.monthlyGames': increment(1)
          }));
          toast.success(`A equipa ${challenger.name} ganhou um Escudo por 10 jogos este mês!`);
        }

        // Update voting streaks for users who voted correctly
        if (challenge.votes) {
          Object.entries(challenge.votes).forEach(([voterId, votedTeamId]) => {
            const isCorrect = votedTeamId === challenger.id;
            if (isCorrect) {
              // Correct vote
              const voterTeamObj = teams.find(t => t.createdBy === voterId || t.captainId === voterId);
              
              if (voterId === user?.uid) {
                const newStreak = (profile?.votingStreak || 0) + 1;
                const rewardTrump = newStreak % 10 === 0;
                batch.push(updateDoc(doc(db, 'users', user.uid), { 
                  votingStreak: newStreak,
                  correctPredictionsCount: increment(1)
                }));
                if (profile?.teamId) {
                  batch.push(updateDoc(doc(db, 'teams', profile.teamId), {
                    correctPredictionsCount: increment(1),
                    votingStreak: newStreak
                  }));
                  if (rewardTrump) {
                    batch.push(updateDoc(doc(db, 'teams', profile.teamId), {
                      revengeTrumps: increment(1),
                      'trumpsEarnedBreakdown.predictions': increment(1)
                    }));
                    toast.success('Ganhaste um Trunfo de Desforra para a tua equipa por 10 palpites corretos!');
                  }
                }
              } else if (voterTeamObj) {
                const newStreak = (voterTeamObj.votingStreak || 0) + 1;
                const rewardTrump = newStreak % 10 === 0;
                batch.push(updateDoc(doc(db, 'teams', voterTeamObj.id), {
                  correctPredictionsCount: increment(1),
                  votingStreak: newStreak
                }));
                if (rewardTrump) {
                  batch.push(updateDoc(doc(db, 'teams', voterTeamObj.id), {
                    revengeTrumps: increment(1),
                    'trumpsEarnedBreakdown.predictions': increment(1)
                  }));
                }
              }
            } else {
              // Incorrect vote
              if (voterId === user?.uid) {
                batch.push(updateDoc(doc(db, 'users', user.uid), { votingStreak: 0 }));
                if (profile?.teamId) {
                  batch.push(updateDoc(doc(db, 'teams', profile.teamId), { votingStreak: 0 }));
                }
              } else {
                const voterTeamObj = teams.find(t => t.createdBy === voterId || t.captainId === voterId);
                if (voterTeamObj) {
                  batch.push(updateDoc(doc(db, 'teams', voterTeamObj.id), { votingStreak: 0 }));
                }
              }
            }
          });
        }
      } else {
        // Challenger Lost
        batch.push(updateDoc(doc(db, 'teams', defender.id), { 
          hasPriority: true, 
          lastActivityAt: new Date().toISOString(),
          lastMatchEffect: 'defended'
        }));
        batch.push(updateDoc(doc(db, 'teams', challenger.id), { 
          hasPriority: false, 
          lastActivityAt: new Date().toISOString(),
          lastMatchEffect: 'failed'
        }));

        // Underdog logic for defender win
        let defenderPointsBonus = 10;
        let challengerPointsBonus = 0;

        // Substitute penalty
        if (challenge.pendingResult.defenderUsedSubstitute) {
          defenderPointsBonus = 5; // Half points for win with substitute
        }

        if (challenge.isUnderdog) {
          if (challenge.isUnderdog === defender.id) {
            batch.push(updateDoc(doc(db, 'teams', defender.id), { 
              underdogVotedCount: increment(1),
              underdogWins: increment(1)
            }));
            defenderPointsBonus += 1;
            challengerPointsBonus -= 1;
          } else if (challenge.isUnderdog === challenger.id) {
            batch.push(updateDoc(doc(db, 'teams', challenger.id), { 
              underdogVotedCount: increment(1)
            }));
          }
        }

        // Check if defender was a guardian and gets a key
        const catTeams = teams.filter(t => t.category === defender.category);
        const isLastOfCat = defender.position === Math.max(...catTeams.map(t => t.position));
        const isGuardian = isLastOfCat && (defender.category === 'M4' || defender.category === 'M3' || defender.category === 'M2');
        
        if (isGuardian) {
          batch.push(updateDoc(doc(db, 'teams', defender.id), {
            hasKey: true,
            keyEarnedAt: new Date().toISOString()
          }));
          toast.success(`${defender.name} ganhou uma Chave por defender a sua posição!`);
        }

        const newChallengerPos = Math.min(teams.length, challenger.position + 3);
        const newDefenderPos = defender.position; // Defender stays
        const teamsToShift = teams.filter(t => t.position > challenger.position && t.position <= newChallengerPos);
        teamsToShift.forEach(t => {
          batch.push(updateDoc(doc(db, 'teams', t.id), { 
            position: t.position - 1,
            category: getTeamCategory(t.position - 1),
            level: getTeamLevel(t.position - 1)
          }));
        });

        batch.push(updateDoc(doc(db, 'teams', challenger.id), {
          position: newChallengerPos,
          category: getTeamCategory(newChallengerPos),
          level: getTeamLevel(newChallengerPos),
          isLocked: true,
          gatesOpen: false, // Reset if it was a promotion match
          streak: 0,
          points: Math.max(0, (challenger.points || 0) + challengerPointsBonus),
          totalGames: increment(1),
          highestPosition: Math.min(challenger.highestPosition || 999, newChallengerPos),
          lowestPosition: Math.max(challenger.lowestPosition || 0, newChallengerPos),
          matchHistory: [{ opponentName: defender.name, result: score, date: new Date().toISOString(), wasWinner: false }, ...(challenger.matchHistory || [])]
        }));

        batch.push(updateDoc(doc(db, 'teams', defender.id), {
          category: getTeamCategory(newDefenderPos),
          level: getTeamLevel(newDefenderPos),
          gatesOpen: true,
          lastDefendedAt: new Date().toISOString(),
          streak: (defender.streak || 0) + 1,
          points: (defender.points || 0) + defenderPointsBonus,
          totalGames: increment(1),
          wonGames: increment(1),
          highestPosition: Math.min(defender.highestPosition || 999, newDefenderPos),
          lowestPosition: Math.max(defender.lowestPosition || 0, newDefenderPos),
          matchHistory: [{ opponentName: challenger.name, result: score, date: new Date().toISOString(), wasWinner: true }, ...(defender.matchHistory || [])]
        }));

        // Win streak reward (5 wins)
        if ((defender.streak + 1) % 5 === 0) {
          batch.push(updateDoc(doc(db, 'teams', defender.id), {
            revengeTrumps: increment(1),
            'trumpsEarnedBreakdown.winStreak': increment(1)
          }));
          toast.success(`A equipa ${defender.name} ganhou um Trunfo por 5 vitórias consecutivas!`);
        }

        // Monthly games reward (10 games)
        if ((defender.monthlyMatches + 1) % 10 === 0) {
          batch.push(updateDoc(doc(db, 'teams', defender.id), {
            shieldTrumps: increment(1),
            'trumpsEarnedBreakdown.monthlyGames': increment(1)
          }));
          toast.success(`A equipa ${defender.name} ganhou um Escudo por 10 jogos este mês!`);
        }

        // Update voting streaks for users who voted correctly
        if (challenge.votes) {
          Object.entries(challenge.votes).forEach(([voterId, votedTeamId]) => {
            const isCorrect = votedTeamId === defender.id;
            if (isCorrect) {
              const voterTeamObj = teams.find(t => t.createdBy === voterId || t.captainId === voterId);
              if (voterId === user?.uid) {
                const newStreak = (profile?.votingStreak || 0) + 1;
                const rewardTrump = newStreak % 10 === 0;
                batch.push(updateDoc(doc(db, 'users', user.uid), { 
                  votingStreak: newStreak,
                  correctPredictionsCount: increment(1)
                }));
                if (profile?.teamId) {
                  batch.push(updateDoc(doc(db, 'teams', profile.teamId), {
                    correctPredictionsCount: increment(1),
                    votingStreak: newStreak
                  }));
                  if (rewardTrump) {
                    batch.push(updateDoc(doc(db, 'teams', profile.teamId), {
                      revengeTrumps: increment(1),
                      'trumpsEarnedBreakdown.predictions': increment(1)
                    }));
                    toast.success('Ganhaste um Trunfo de Desforra para a tua equipa por 10 palpites corretos!');
                  }
                }
              } else if (voterTeamObj) {
                const newStreak = (voterTeamObj.votingStreak || 0) + 1;
                const rewardTrump = newStreak % 10 === 0;
                batch.push(updateDoc(doc(db, 'teams', voterTeamObj.id), {
                  correctPredictionsCount: increment(1),
                  votingStreak: newStreak
                }));
                if (rewardTrump) {
                  batch.push(updateDoc(doc(db, 'teams', voterTeamObj.id), {
                    revengeTrumps: increment(1),
                    'trumpsEarnedBreakdown.predictions': increment(1)
                  }));
                }
              }
            } else {
              if (voterId === user?.uid) {
                batch.push(updateDoc(doc(db, 'users', user.uid), { votingStreak: 0 }));
                if (profile?.teamId) {
                  batch.push(updateDoc(doc(db, 'teams', profile.teamId), { votingStreak: 0 }));
                }
              } else {
                const voterTeamObj = teams.find(t => t.createdBy === voterId || t.captainId === voterId);
                if (voterTeamObj) {
                  batch.push(updateDoc(doc(db, 'teams', voterTeamObj.id), { votingStreak: 0 }));
                }
              }
            }
          });
        }
      }

      await Promise.all(batch);
      toast.success('Resultado validado com sucesso!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'challenges');
    }
  };

  const handleEasterEggClick = () => {
    setEasterEggClicks(prev => {
      const next = prev + 1;
      if (next === 4) {
        toast('Cuidado! vê lá se não acordas o Dragão...', { icon: '🐉', duration: 4000 });
      }
      return next;
    });
  };

  useEffect(() => {
    if (easterEggClicks >= 7) {
      setShowEasterEgg(true);
      setEasterEggClicks(0);
    }
  }, [easterEggClicks]);

  if (authLoading || (user && loading)) return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) return <LoginView />;

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onLogoClick={handleEasterEggClick} />
      
      <main className="max-w-7xl mx-auto px-4 pt-8 lg:pt-32 pb-32">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && <HomeView setActiveTab={setActiveTab} />}
            {activeTab === 'ranking' && <RankingView challenges={challenges} teams={teams} loading={loading} setActiveTab={setActiveTab} createPromotionChallenge={createPromotionChallenge} />}
            {activeTab === 'challenges' && <ChallengesView teams={teams} handleValidateResult={handleValidateResult} />}
            {activeTab === 'team' && <TeamsView teams={teams} setActiveTab={setActiveTab} />}
            {activeTab === 'admin' && (profile?.role === 'admin' || auth.currentUser?.email === 'cirilomcaraujo@gmail.com') && (
              <AdminView teams={teams} challenges={challenges} loading={loading} handleValidateResult={handleValidateResult} createPromotionChallenge={createPromotionChallenge} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Branding */}
      <footer className="max-w-7xl mx-auto px-4 pb-32 lg:pb-8 flex flex-col items-center gap-4 border-t border-zinc-900 pt-8 opacity-50 hover:opacity-100 transition-opacity">
        <div className="flex flex-col items-center gap-4">
          <button 
            onClick={handleEasterEggClick}
            className="w-24 h-24 bg-white/5 rounded-2xl overflow-hidden p-2 border border-zinc-800 shadow-2xl flex items-center justify-center transition-transform active:scale-95"
          >
            <SafeImage 
              src="/dragao_verde.png" 
              alt="Creative Studio Logo" 
              className="w-full h-full object-contain"
              fallback={<div className="text-emerald-600 font-black text-xs">CS</div>}
            />
          </button>
          <div className="text-center">
            <button 
              onClick={handleEasterEggClick}
              className="text-[10px] text-zinc-600 uppercase tracking-[0.2em] font-black hover:text-emerald-500 transition-colors"
            >
              Powered by Sir ILO
            </button>
            <p className="text-[8px] text-zinc-700 mt-1 uppercase tracking-widest font-bold">Creative Studio</p>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {showEasterEgg && <EasterEgg onClose={() => setShowEasterEgg(false)} />}
      </AnimatePresence>

      <InactivityChecker />

      <Toaster position="top-right" />
    </div>
  );
};

const InactivityChecker = () => {
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'teams'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTeams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Team)));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!teams.length) return;

    const check = async () => {
      const now = new Date();
      const batch: Promise<any>[] = [];

      for (const team of teams) {
        // 1. Key Expiration (7 days)
        if (team.hasKey && team.keyEarnedAt) {
          const earnedAt = new Date(team.keyEarnedAt);
          const diffDays = (now.getTime() - earnedAt.getTime()) / (1000 * 3600 * 24);
          if (diffDays >= 7) {
            batch.push(updateDoc(doc(db, 'teams', team.id), { 
              hasKey: false,
              keyEarnedAt: null 
            }));
            toast(`A chave da equipa ${team.name} expirou!`, { icon: '🔑' });
          }
        }

        // 2. Inactivity Penalty (15 days)
        if (team.lastActivityAt) {
          const lastActivity = new Date(team.lastActivityAt);
          const diffDays = (now.getTime() - lastActivity.getTime()) / (1000 * 3600 * 24);
          if (diffDays >= 15) {
            const currentPos = team.position;
            const lastPos = teams.length;
            
            if (currentPos < lastPos) {
              const teamsToShift = teams.filter(t => t.position > currentPos);
              teamsToShift.forEach(t => {
                batch.push(updateDoc(doc(db, 'teams', t.id), { position: t.position - 1 }));
              });
              
              batch.push(updateDoc(doc(db, 'teams', team.id), {
                position: lastPos,
                points: Math.max(0, team.points - 15),
                lastActivityAt: now.toISOString(),
                category: teams.find(t => t.position === lastPos)?.category || team.category
              }));
              
              toast.error(`Equipa ${team.name} penalizada por inatividade! (15 dias)`);
            }
          }
        }
      }

      if (batch.length > 0) {
        try {
          await Promise.all(batch);
        } catch (error) {
          console.error('Error in InactivityChecker:', error);
        }
      }
    };

    const timeout = setTimeout(check, 5000);
    return () => clearTimeout(timeout);
  }, [teams]);

  return null;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
