import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, addMonths, subMonths } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { Wand2, MonitorPlay, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateMagicContent } from '../lib/gemini';

const CalendarView = () => {
    const navigate = useNavigate();
    // Default to Jan 2026 as requested, but allow navigation
    const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));
    const [isPlanning, setIsPlanning] = useState(false);
    const [planningStatus, setPlanningStatus] = useState({ day: '', task: '', percent: 0 });
    const [monthlyMechanics, setMonthlyMechanics] = useState('');

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const handlePlanMonth = async () => {
        setIsPlanning(true);
        const daysInMonth = calendarDays.filter(d => format(d, 'M') === format(currentDate, 'M'));

        try {
            const prompt = `Actúa como un experto planificador de contenido de redes sociales.
            Estoy en el mes de ${format(currentDate, 'MMMM yyyy')}.
            La dinamica mensual es: "${monthlyMechanics}".
            
            NECESITO GENERAR UNA ESTRUCTURA DE CONTENIDO PARA TODO EL MES.
            
            Por ahora, solo simula que estás trabajando duro procesando día por día.
            Genera una salida de texto que describa lo que estás pensando para cada día del mes, formato streaming.
            Menciona el día y el tipo de contenido.
            `;

            await generateMagicContent(prompt, (chunk, fullText) => {
                setPlanningStatus(prev => ({
                    ...prev,
                    task: chunk.slice(0, 100) + "...",
                    percent: prev.percent < 90 ? prev.percent + 1 : 90
                }));
            });

            setPlanningStatus({ day: 'Terminado!', task: 'Planificación Lista', percent: 100 });
        } catch (error) {
            console.error(error);
            setPlanningStatus({ day: 'Error', task: 'No se pudo generar el plan', percent: 0 });
        } finally {
            setTimeout(() => {
                setIsPlanning(false);
                setPlanningStatus({ day: '', task: '', percent: 0 });
            }, 2000);
        }
    };

    return (
        <div className="space-y-6 relative">

            {/* Planning Modal Overlay */}
            {isPlanning && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(15, 23, 42, 0.8)',
                    backdropFilter: 'blur(8px)',
                    zIndex: 200,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <div className="glass-panel" style={{ padding: '3rem', maxWidth: '500px', width: '90%', textAlign: 'center' }}>
                        <Wand2 size={48} className="text-accent mb-4 mx-auto animate-pulse" />
                        <h2 className="text-2xl font-bold mb-2">Creando Magia...</h2>
                        <div className="text-xl font-semibold text-primary mb-2">{planningStatus.day}</div>
                        <p className="text-muted mb-6">{planningStatus.task}</p>

                        {/* Progress Bar */}
                        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                                width: `${planningStatus.percent}%`,
                                height: '100%',
                                background: 'var(--gradient-main)',
                                transition: 'width 0.2s ease'
                            }}></div>
                        </div>
                        <div className="mt-2 text-right text-sm text-muted">{planningStatus.percent}%</div>
                    </div>
                </div>
            )}

            {/* Header & Magic Button */}
            <div className="flex justify-between items-center mb-8" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="glass-button"><ChevronLeft /></button>
                    <h2 className="text-3xl font-bold text-gradient capitalize">{format(currentDate, 'MMMM yyyy')}</h2>
                    <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="glass-button"><ChevronRight /></button>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="glass-button" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                        Programar Publicaciones
                    </button>
                    <button className="magic-button" onClick={handlePlanMonth} disabled={isPlanning}>
                        <Wand2 size={20} />
                        Planear Mes Completo
                    </button>
                </div>
            </div>

            {/* Monthly Dynamics & Screen Guide Config */}
            <div className="glass-panel p-6 mb-8" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                {/* Visual Guide */}
                <div style={{ background: 'rgba(6, 182, 212, 0.05)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(6, 182, 212, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <MonitorPlay className="text-accent" />
                        <h3 className="text-xl font-semibold" style={{ margin: 0 }}>Guía Visual del Mes</h3>
                    </div>
                    <p className="text-gray-300">
                        Tema: "Nuevos Comienzos y Estrategia". Foco en contenido educativo y lifestyle.
                        Color Clave: Azul Eléctrico.
                    </p>
                </div>

                {/* Mechanics Config */}
                <div>
                    <label className="block text-sm text-muted mb-2 font-bold">Dinámica y Mecánica del Mes</label>
                    <textarea
                        value={monthlyMechanics}
                        onChange={(e) => setMonthlyMechanics(e.target.value)}
                        placeholder="Define la estrategia, ofertas o dinámicas especificas para este mes..."
                        rows={3}
                        style={{ width: '100%', resize: 'none', background: 'rgba(0,0,0,0.2)' }}
                    />
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="glass-panel p-6" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                    {weekDays.map(day => (
                        <div key={day} style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                            {day}
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem' }}>
                    {calendarDays.map(day => {
                        const isCurrentMonth = format(day, 'M') === format(currentDate, 'M');
                        return (
                            <div
                                key={day.toString()}
                                onClick={() => navigate(`/day/${format(day, 'yyyy-MM-dd')}`)}
                                className={`glass-panel day-card ${!isCurrentMonth ? 'opacity-50' : ''}`}
                                style={{
                                    aspectRatio: '1',
                                    padding: '10px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    transition: 'all 0.2s',
                                    background: 'rgba(255,255,255,0.03)'
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.transform = 'scale(1)'; }}
                            >
                                <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{format(day, 'd')}</span>

                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }} title="3 Imágenes Planeadas"></div>
                                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} title="5 Videos Planeados"></div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default CalendarView;
