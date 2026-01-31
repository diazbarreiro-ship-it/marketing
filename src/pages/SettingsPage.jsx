import React, { useState, useEffect } from 'react';
import { Upload, Save, Instagram, Facebook, Youtube, Mail, Video, User, CheckCircle, Loader2, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateSimpleContent } from '../lib/gemini';

const SettingsPage = () => {
    const [avatarImages, setAvatarImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notification, setNotification] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);

    // Business Config State
    const [businessConfig, setBusinessConfig] = useState({
        description: '',
        landingPage: '',
        contactPhone: '',
        whatsappGroup: ''
    });

    const [socialConfig, setSocialConfig] = useState({
        instagram: '',
        facebook: '',
        youtube: '',
        tiktok: '',
        email: '',
        autoPublish: false
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();

            // For now, if no auth, we just skip loading or load from local helper if we were persisting there
            // But assuming we want to use the table we made:
            // Since we don't have auth flow fully built, we might struggle with RLS.
            // TEMPORARY FIX: We will just try to fetch the first row for now if RLS allows, 
            // OR we will assume the user handles auth elsewhere. 
            // Given the prompt "integrated to my crm", I assume some auth context exists.
            // If not, I'll fallback to fetching the most recent setting or create one.

            const { data, error } = await supabase
                .from('app_settings')
                .select('*')
                .limit(1)
                .single();

            if (data) {
                setSocialConfig(data.social_config || socialConfig);
                setBusinessConfig(data.business_config || businessConfig);
                setAvatarImages(data.avatar_urls || []);
            }
        } catch (error) {
            console.error("Error loading settings", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Upsert mechanism
            // Since we might not have a user_id if not logged in, we'll try to update the first record
            // or insert a new one. 
            // Warning: RLS might block this without a session.

            const payload = {
                social_config: socialConfig,
                business_config: businessConfig, // Ensure we add this column to DB or store in JSONB
                avatar_urls: avatarImages,
                updated_at: new Date()
            };

            const { data: existing } = await supabase.from('app_settings').select('id').limit(1).single();

            let result;
            if (existing) {
                result = await supabase.from('app_settings').update(payload).eq('id', existing.id);
            } else {
                result = await supabase.from('app_settings').insert([payload]);
            }

            if (result.error) throw result.error;

            showNotification('Settings saved successfully!', 'success');
        } catch (error) {
            console.error("Save error:", error);
            showNotification(`Error: ${error.message || 'Unknown error'}`, 'error');
        } finally {
            setSaving(false);
        }
    };

    const showNotification = (msg, type) => {
        setNotification({ msg, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const handleMagicDescription = async () => {
        if (!businessConfig.description) return;
        setIsGenerating(true);
        try {
            const prompt = `Actua como un experto consultor de marketing y copywriter. Mejora la siguiente descripción de negocio para que sea más atractiva, profesional y "verbosa" (detallada y persuasiva), pero manteniendo la esencia. Hazlo en español de México.
           
           Descripción actual: "${businessConfig.description}"`;

            const enhanced = await generateSimpleContent(prompt);
            setBusinessConfig(prev => ({ ...prev, description: enhanced }));
            showNotification('Descripción mejorada con magia!', 'success');
        } catch (err) {
            showNotification('Error generando magia: ' + err.message, 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAvatarUpload = (e) => {
        const files = Array.from(e.target.files);
        // Mock upload
        const newImages = files.map(f => URL.createObjectURL(f));
        setAvatarImages([...avatarImages, ...newImages]);
    };

    const handleChange = (field, value) => {
        setSocialConfig(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className="layout-container" style={{ maxWidth: '1000px' }}>
            <h1 className="text-3xl font-bold mb-8 text-gradient">Configuration</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>

                {/* Business & Contact Config */}
                <div className="glass-panel p-6" style={{ gridColumn: '1 / -1', padding: '2rem', marginBottom: '2rem' }}>
                    <h2 className="text-xl font-bold mb-6 text-gradient">Definición del Negocio</h2>

                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                        <div>
                            <label className="block text-sm text-muted mb-2">Descripción del Negocio (Misión, Visión, Tono)</label>
                            <textarea
                                rows={6}
                                placeholder="Describe tu negocio aquí..."
                                value={businessConfig.description}
                                onChange={(e) => setBusinessConfig({ ...businessConfig, description: e.target.value })}
                                style={{ width: '100%', resize: 'none' }}
                            />
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                                <button
                                    className="magic-button"
                                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                                    onClick={handleMagicDescription}
                                    disabled={isGenerating}
                                >
                                    {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                                    ✨ Mejora Mágica con IA (Verbosa)
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label className="block text-sm text-muted mb-2">Landing Page Principal</label>
                                <input
                                    type="text"
                                    placeholder="https://tu-negocio.com"
                                    value={businessConfig.landingPage}
                                    onChange={(e) => setBusinessConfig({ ...businessConfig, landingPage: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-muted mb-2">Número de Contacto</label>
                                <input
                                    type="text"
                                    placeholder="+52 55 1234 5678"
                                    value={businessConfig.contactPhone}
                                    onChange={(e) => setBusinessConfig({ ...businessConfig, contactPhone: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-muted mb-2">Grupo de WhatsApp (Call to Action)</label>
                                <input
                                    type="text"
                                    placeholder="https://chat.whatsapp.com/..."
                                    value={businessConfig.whatsappGroup}
                                    onChange={(e) => setBusinessConfig({ ...businessConfig, whatsappGroup: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Social Media Config */}
                <div className="glass-panel p-6" style={{ padding: '2rem' }}>
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        Connect Accounts
                    </h2>

                    <div className="space-y-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div>
                            <label className="block text-sm text-muted mb-2 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Instagram className="text-accent" size={18} /> Instagram Token / ID
                            </label>
                            <input
                                type="text"
                                placeholder="Paste API Token or User ID"
                                value={socialConfig.instagram}
                                onChange={e => handleChange('instagram', e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-muted mb-2 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Facebook className="text-primary" size={18} /> Facebook Page ID
                            </label>
                            <input
                                type="text"
                                placeholder="Page ID"
                                value={socialConfig.facebook}
                                onChange={e => handleChange('facebook', e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-muted mb-2 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Youtube className="text-red-500" size={18} /> YouTube Channel
                            </label>
                            <input
                                type="text"
                                placeholder="Channel ID"
                                value={socialConfig.youtube}
                                onChange={e => handleChange('youtube', e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-muted mb-2 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Video size={18} /> TikTok Access
                            </label>
                            <input
                                type="text"
                                placeholder="Access Key"
                                value={socialConfig.tiktok}
                                onChange={e => handleChange('tiktok', e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-muted mb-2 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Mail size={18} /> Email Provider Config
                            </label>
                            <input
                                type="email"
                                placeholder="SMTP / API Settings"
                                value={socialConfig.email}
                                onChange={e => handleChange('email', e.target.value)}
                            />
                        </div>

                        <div className="glass-panel" style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                                <div style={{ fontWeight: 'bold' }}>Auto-Publish</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Automatically upload when schedule is met</div>
                            </div>
                            <label className="switch">
                                <input
                                    type="checkbox"
                                    checked={socialConfig.autoPublish}
                                    onChange={e => handleChange('autoPublish', e.target.checked)}
                                    style={{ width: 'auto' }}
                                />
                                <span className="slider round"></span>
                            </label>
                        </div>

                    </div>
                </div>

                {/* Avatar Config */}
                <div className="glass-panel p-6" style={{ padding: '2rem' }}>
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <User size={24} /> Avatar Configuration
                    </h2>
                    <p className="text-muted text-sm mb-6">
                        Upload clear photos of the model. These references will be used by the AI to maintain consistency in generated images.
                    </p>

                    <div style={{
                        border: '2px dashed var(--border-glass)',
                        borderRadius: '16px',
                        padding: '2rem',
                        textAlign: 'center',
                        marginBottom: '2rem',
                        cursor: 'pointer',
                        transition: 'background 0.2s'
                    }}
                        className="hover:bg-white/5"
                    >
                        <input type="file" multiple id="avatar-upload" style={{ display: 'none' }} onChange={handleAvatarUpload} />
                        <label htmlFor="avatar-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Upload size={24} className="text-accent" />
                            </div>
                            <div>
                                <div style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>Click to Upload</div>
                                <div className="text-muted">JPG, PNG (Max 5MB)</div>
                            </div>
                        </label>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                        {avatarImages.map((src, i) => (
                            <div key={i} className="glass-panel" style={{ overflow: 'hidden', aspectRatio: '1', padding: 0 }}>
                                <img src={src} alt="Avatar Ref" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                        ))}
                        {avatarImages.length === 0 && (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                No reference photos uploaded yet.
                            </div>
                        )}
                    </div>

                </div>

            </div>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
                {notification && (
                    <div style={{
                        color: notification.type === 'error' ? '#ef4444' : '#22c55e',
                        fontWeight: 'bold',
                        display: 'flex', alignItems: 'center', gap: '0.5rem'
                    }}>
                        {notification.type === 'success' && <CheckCircle size={18} />}
                        {notification.msg}
                    </div>
                )}
                <button
                    className="magic-button"
                    style={{ width: '200px', justifyContent: 'center' }}
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? <Loader2 className="animate-spin" /> : <Save />}
                    {saving ? 'Saving...' : 'Save Settings'}
                </button>
            </div>
        </div>
    );
};

export default SettingsPage;
