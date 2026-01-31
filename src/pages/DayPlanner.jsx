import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Wand2, Image as ImageIcon, Video, Upload, Save, Bot, Layers, Sparkles, Loader2 } from 'lucide-react';
import { generateSimpleContent } from '../lib/gemini';

const DayPlanner = () => {
    const { date } = useParams();
    const navigate = useNavigate();
    const [selectedId, setSelectedId] = useState('img1');
    const [aiModel, setAiModel] = useState('gemini'); // 'gemini' | 'gpt'
    const [generating, setGenerating] = useState(false);

    // Mock data state - in real app would load from Supabase
    const [planItems, setPlanItems] = useState([
        { id: 'img1', type: 'image', title: 'Morning Post', copy: '', ideas: '', images: [] },
        { id: 'img2', type: 'image', title: 'Educational Carousel', copy: '', ideas: '', images: [] },
        { id: 'img3', type: 'image', title: 'Evening Engage', copy: '', ideas: '', images: [] },
        { id: 'vid1', type: 'video', title: 'Product Reel', videoType: 'Showcase', script: '', videoUrl: null },
        { id: 'vid2', type: 'video', title: 'Behind the Scenes', videoType: 'Lifestyle', script: '', videoUrl: null },
        { id: 'vid3', type: 'video', title: 'Testimonial', videoType: 'Social Proof', script: '', videoUrl: null },
        { id: 'vid4', type: 'video', title: 'Feature Reveal', videoType: 'Teaser', script: '', videoUrl: null },
        { id: 'vid5', type: 'video', title: 'Trend Music', videoType: 'Viral', script: '', videoUrl: null },
    ]);

    const selectedItem = planItems.find(i => i.id === selectedId);

    const handleMagicGenerate = async () => {
        if (aiModel === 'gpt') {
            alert("ChatGPT integration coming soon. Using Gemini.");
        }
        setGenerating(true);

        try {
            const prompt = `Actúa como un experto en Marketing Digital y Copywriting.
        Genera contenido para:
        Título: ${selectedItem.title}
        Tipo: ${selectedItem.type}
        ${selectedItem.type === 'video' ? `Tipo Video: ${selectedItem.videoType}` : ''}
        
        Si es imagen, dame una descripción visual detallada (prompt de imagen) y un Caption (Copy) atractivo con hashtags.
        Si es video, dame un guión corto (Script) detallado escena por escena.
        
        Responde SOLO en JSON formateado así:
        {
           "ideas": "...",
           "copy": "...",
           "script": "..."
        }
        `;

            const result = await generateSimpleContent(prompt);
            // Clean JSON markdown if present
            let jsonText = result.replace(/```json/g, '').replace(/```/g, '').trim();
            // Sometimes Gemini adds extra text preamble, try to find the first { and last }
            const firstBrace = jsonText.indexOf('{');
            const lastBrace = jsonText.lastIndexOf('}');
            if (firstBrace > -1 && lastBrace > -1) {
                jsonText = jsonText.substring(firstBrace, lastBrace + 1);
            }

            const data = JSON.parse(jsonText);

            updateItem(selectedId, {
                ideas: data.ideas || '',
                copy: data.copy || '',
                script: data.script || ''
            });

        } catch (error) {
            console.error("Magic Error:", error);
            alert("Error generando contenido mágico. Revisa la consola.");
        } finally {
            setGenerating(false);
        }
    };

    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        // In real app, upload to Supabase Storage and get URL
        const newImages = files.map(f => URL.createObjectURL(f));
        updateItem(selectedId, { images: [...(selectedItem.images || []), ...newImages] });
    };

    const updateItem = (id, changes) => {
        setPlanItems(items => items.map(i => i.id === id ? { ...i, ...changes } : i));
    };

    return (
        <div style={{ height: 'calc(100vh - 140px)', display: 'flex', gap: '20px' }}>

            {/* Sidebar */}
            <div className="glass-panel" style={{ width: '300px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-glass)' }}>
                    <button onClick={() => navigate('/')} className="glass-button" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
                        <ArrowLeft size={14} /> Back to Month
                    </button>
                    <h2 className="text-xl font-bold">{date}</h2>
                    <div className="text-muted text-sm">Content Roadmap</div>
                </div>

                <div style={{ padding: '1rem', overflowY: 'auto', flex: 1 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {planItems.map(item => (
                            <button
                                key={item.id}
                                onClick={() => setSelectedId(item.id)}
                                className={`glass-button ${selectedId === item.id ? 'active-item' : ''}`}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    width: '100%',
                                    textAlign: 'left',
                                    background: selectedId === item.id ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
                                    borderColor: selectedId === item.id ? 'var(--primary)' : 'transparent'
                                }}
                            >
                                {item.type === 'image' ? <ImageIcon size={18} className="text-accent" /> : <Video size={18} className="text-primary" />}
                                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.title}</div>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{item.type === 'video' ? item.videoType : 'Graphic'}</div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="glass-panel" style={{ flex: 1, padding: '2rem', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>

                {/* Header Area */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <h1 className="text-3xl font-bold text-gradient">{selectedItem.title}</h1>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                            {selectedItem.type === 'video' && <span style={{ background: 'var(--primary)', color: 'white', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem' }}>{selectedItem.videoType}</span>}
                            <span>{selectedItem.type === 'image' ? 'Single Image/Carousel' : 'Video Content'}</span>
                        </div>
                    </div>

                    <div className="flex gap-2" style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ display: 'flex', background: 'var(--bg-glass-heavy)', borderRadius: '12px', padding: '4px' }}>
                            <button
                                onClick={() => setAiModel('gemini')}
                                style={{ padding: '8px 12px', borderRadius: '8px', border: 'none', background: aiModel === 'gemini' ? 'var(--primary)' : 'transparent', color: 'white', cursor: 'pointer' }}>
                                Gemini
                            </button>
                            <button
                                onClick={() => setAiModel('gpt')}
                                style={{ padding: '8px 12px', borderRadius: '8px', border: 'none', background: aiModel === 'gpt' ? 'var(--accent)' : 'transparent', color: 'white', cursor: 'pointer' }}>
                                GPT-4
                            </button>
                        </div>
                        <button className="magic-button" onClick={handleMagicGenerate} disabled={generating}>
                            {generating ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
                            {generating ? 'Magia...' : 'Generar Magia'}
                        </button>
                    </div>
                </div>

                {/* Content Editor */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', flex: 1 }}>

                    {/* Left: Text/Script */}
                    <div className="space-y-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                        {selectedItem.type === 'image' && (
                            <>
                                <div className="glass-panel p-4" style={{ padding: '1rem' }}>
                                    <label className="block text-sm text-muted mb-2">Visual Concept / Prompt</label>
                                    <textarea
                                        value={selectedItem.ideas}
                                        onChange={(e) => updateItem(selectedId, { ideas: e.target.value })}
                                        rows={4}
                                        placeholder="Describe the image..."
                                        style={{ width: '100%', resize: 'none' }}
                                    />
                                </div>
                                <div className="glass-panel p-4" style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <label className="block text-sm text-muted mb-2">Caption / Copy</label>
                                    <textarea
                                        value={selectedItem.copy}
                                        onChange={(e) => updateItem(selectedId, { copy: e.target.value })}
                                        style={{ flex: 1, width: '100%', resize: 'none' }}
                                        placeholder="#Hashtags and caption text..."
                                    />
                                </div>
                            </>
                        )}

                        {selectedItem.type === 'video' && (
                            <div className="glass-panel p-4" style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <label className="block text-sm text-muted mb-2">Video Script / Direction</label>
                                <textarea
                                    value={selectedItem.script}
                                    onChange={(e) => updateItem(selectedId, { script: e.target.value })}
                                    style={{ flex: 1, width: '100%', resize: 'none' }}
                                    placeholder="Scene 1: Intro..."
                                />
                            </div>
                        )}

                    </div>

                    {/* Right: Media Assets */}
                    <div className="space-y-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                        <div className="glass-panel p-4" style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <label className="block text-sm text-muted">Media Assets</label>
                                <label className="glass-button" style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <Upload size={14} /> Upload
                                    <input type="file" multiple accept="image/*,video/*" style={{ display: 'none' }} onChange={handleImageUpload} />
                                </label>
                            </div>

                            <div style={{
                                flex: 1,
                                border: '2px dashed var(--border-glass)',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexWrap: 'wrap',
                                padding: '1rem',
                                gap: '1rem',
                                alignContent: 'flex-start',
                                overflowY: 'auto'
                            }}>
                                {selectedItem.images && selectedItem.images.length > 0 ? (
                                    selectedItem.images.map((url, idx) => (
                                        <div key={idx} style={{ position: 'relative', width: '150px', aspectRatio: '1' }}>
                                            <img src={url} alt={`Upload ${idx}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                                            <div style={{ position: 'absolute', top: 5, right: 5, background: 'rgba(0,0,0,0.5)', borderRadius: '4px', padding: '2px 5px', fontSize: '10px' }}>
                                                {idx + 1}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <Layers size={48} style={{ opacity: 0.5, marginBottom: '1rem' }} />
                                        <p>No media generated or uploaded yet.</p>
                                        <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>Use Magic Generate or Upload content</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <button className="glass-button" style={{
                            background: 'var(--primary)',
                            width: '100%',
                            padding: '1rem',
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            gap: '10px'
                        }}>
                            <Save size={20} /> Save Progress
                        </button>

                    </div>

                </div>

            </div>
        </div>
    );
};

export default DayPlanner;
