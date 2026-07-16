import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faImage, faCamera, faTrash, faPlus } from '@fortawesome/free-solid-svg-icons';
import { entrepriseProfilApi } from '@/services/api';
import { useToast, extractErrorMessage } from '@/components/Toast';
import { EntrepriseFiche } from '@/types';

interface EntrepriseOutletContext {
  refreshFiche: () => Promise<void>;
}

const CATEGORIES = ['Santé', 'Restaurants', 'Commerces', 'Automobile', 'Services', 'Artisanat'];
const JOURS: { key: string; label: string }[] = [
  { key: 'lundi', label: 'Lundi' }, { key: 'mardi', label: 'Mardi' }, { key: 'mercredi', label: 'Mercredi' },
  { key: 'jeudi', label: 'Jeudi' }, { key: 'vendredi', label: 'Vendredi' }, { key: 'samedi', label: 'Samedi' },
  { key: 'dimanche', label: 'Dimanche' },
];
const RESEAUX = [
  { key: 'facebook', label: 'Facebook' }, { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' }, { key: 'linkedin', label: 'LinkedIn' },
];

type Horaire = { ouvert: string; ferme: string } | null;

const inputCls = 'w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30';
const labelCls = 'block text-sm font-medium text-gray-700 mb-1.5';

export default function EntrepriseProfil() {
  const { showToast } = useToast();
  const { refreshFiche } = useOutletContext<EntrepriseOutletContext>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fiche, setFiche] = useState<EntrepriseFiche | null>(null);

  const [nom, setNom] = useState('');
  const [categorie, setCategorie] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [motsCles, setMotsCles] = useState('');
  const [telephone, setTelephone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [siteWeb, setSiteWeb] = useState('');
  const [reseaux, setReseaux] = useState<Record<string, string>>({});
  const [adresse, setAdresse] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [statutOuverture, setStatutOuverture] = useState(true);
  const [horaires, setHoraires] = useState<Record<string, Horaire>>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [galerie, setGalerie] = useState<{ id: number; url: string }[]>([]);
  const [uploadingGalerie, setUploadingGalerie] = useState(false);
  // Empêche le rafraîchissement automatique d'écraser une saisie en cours : posé
  // dès que l'utilisateur touche un champ, levé après un enregistrement réussi.
  const [dirty, setDirty] = useState(false);

  const applyFiche = (data: EntrepriseFiche) => {
    setFiche(data);
    setNom(data.nom);
    setCategorie(data.categorie);
    setCategories(Array.isArray(data.categories) ? data.categories : typeof data.categories === 'string' ? JSON.parse(data.categories || '[]') : []);
    setDescription(data.description || '');
    setMotsCles(data.mots_cles || '');
    setTelephone(data.telephone || '');
    setWhatsapp(data.whatsapp || '');
    setSiteWeb(data.site_web || '');
    const parsedReseaux = typeof data.reseaux_sociaux === 'string' ? JSON.parse(data.reseaux_sociaux || '{}') : data.reseaux_sociaux || {};
    setReseaux(parsedReseaux);
    setAdresse(data.adresse || '');
    setLatitude(data.latitude != null ? String(data.latitude) : '');
    setLongitude(data.longitude != null ? String(data.longitude) : '');
    setVideoUrl(data.video_url || '');
    setStatutOuverture(data.statut_ouverture === 'ouvert');
    const parsedHoraires = typeof data.horaires === 'string' ? JSON.parse(data.horaires || '{}') : data.horaires || {};
    setHoraires(parsedHoraires);
    setLogoPreview(data.logo_url || null);
    setPhotoPreview(data.photo_url || null);
    setGalerie(data.galerie || []);
  };

  const load = () => {
    setLoading(true);
    entrepriseProfilApi.monInscription()
      .then(({ data }: { data: EntrepriseFiche | null }) => { if (data) applyFiche(data); })
      .catch((err) => showToast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Pas d'infra temps réel (websockets) — on repolle en tâche de fond, sans
  // spinner, pour refléter les changements faits depuis l'app mobile. On
  // n'applique jamais la mise à jour si l'utilisateur est en train de saisir
  // quelque chose sur cette page, pour ne jamais écraser une saisie en cours.
  useEffect(() => {
    const interval = setInterval(() => {
      if (dirty) return;
      entrepriseProfilApi.monInscription()
        .then(({ data }: { data: EntrepriseFiche | null }) => { if (data) applyFiche(data); })
        .catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, [dirty]);

  const toggleCategorie = (c: string) => {
    setDirty(true);
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const updateHoraire = (jour: string, field: 'ouvert' | 'ferme', value: string) => {
    setDirty(true);
    setHoraires((current) => {
      const existing = current[jour] || { ouvert: '', ferme: '' };
      const next = { ...existing, [field]: value };
      return { ...current, [jour]: next.ouvert || next.ferme ? next : null };
    });
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDirty(true);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDirty(true);
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleGalerieUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGalerie(true);
    try {
      const { data } = await entrepriseProfilApi.ajouterPhotos(files);
      setGalerie(data);
      showToast('Photos ajoutées');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setUploadingGalerie(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    try {
      await entrepriseProfilApi.supprimerPhoto(photoId);
      setGalerie((prev) => prev.filter((p) => p.id !== photoId));
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await entrepriseProfilApi.update(
        {
          nom: nom.trim(), categorie, description: description.trim(), mots_cles: motsCles.trim(),
          telephone: telephone.trim(), whatsapp: whatsapp.trim(), site_web: siteWeb.trim(),
          adresse: adresse.trim(), latitude: latitude || undefined, longitude: longitude || undefined,
          video_url: videoUrl.trim(), statut_ouverture: statutOuverture ? 'ouvert' : 'ferme',
          categories, reseaux_sociaux: reseaux, horaires,
        },
        logoFile, photoFile
      );
      showToast('Fiche mise à jour');
      setDirty(false);
      load();
      refreshFiche();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-sm text-gray-400">Chargement…</div>;
  if (!fiche) return null;

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Profil de l'entreprise</h1>
        <p className="text-sm text-gray-500">Ces informations sont visibles publiquement dans l'annuaire.</p>
      </div>

      <form onSubmit={handleSave} onChange={() => setDirty(true)} className="space-y-8">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Images</h2>
          <div className="flex flex-wrap gap-6">
            <label className="cursor-pointer">
              <div className="w-24 h-24 rounded-2xl bg-primary-light flex items-center justify-center overflow-hidden relative">
                {logoPreview ? <img src={logoPreview} className="w-full h-full object-cover" /> : <FontAwesomeIcon icon={faImage} className="text-primary" />}
                <div className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center border-2 border-white">
                  <FontAwesomeIcon icon={faCamera} className="text-white" size="xs" />
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center mt-1.5">Logo</p>
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
            </label>
            <label className="cursor-pointer">
              <div className="w-24 h-24 rounded-2xl bg-primary-light flex items-center justify-center overflow-hidden relative">
                {photoPreview ? <img src={photoPreview} className="w-full h-full object-cover" /> : <FontAwesomeIcon icon={faCamera} className="text-primary" />}
                <div className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center border-2 border-white">
                  <FontAwesomeIcon icon={faCamera} className="text-white" size="xs" />
                </div>
              </div>
              <p className="text-xs text-gray-500 text-center mt-1.5">Photo de couverture</p>
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>

          <h3 className="text-sm font-semibold text-gray-700 mt-6 mb-3">Galerie photos</h3>
          <div className="flex flex-wrap gap-3">
            {galerie.map((p) => (
              <div key={p.id} className="relative w-20 h-20 rounded-xl overflow-hidden group">
                <img src={p.url} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleDeletePhoto(p.id)}
                  className="absolute inset-0 bg-gray-900/50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                >
                  <FontAwesomeIcon icon={faTrash} size="sm" />
                </button>
              </div>
            ))}
            <label className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:text-primary hover:border-primary cursor-pointer transition-colors">
              {uploadingGalerie ? <span className="text-xs">…</span> : <FontAwesomeIcon icon={faPlus} />}
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalerieUpload} disabled={uploadingGalerie} />
            </label>
          </div>

          <div className="mt-6">
            <label className={labelCls}>Vidéo de présentation (lien YouTube, optionnel)</label>
            <input className={inputCls} placeholder="https://youtube.com/..." value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Informations générales</h2>
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Nom de l'entreprise</label>
              <input className={inputCls} value={nom} onChange={(e) => setNom(e.target.value)} required />
            </div>
            <div>
              <label className={labelCls}>Catégorie principale</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => { setDirty(true); setCategorie(c); }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${categorie === c ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Catégories additionnelles (affichage annuaire)</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleCategorie(c)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${categories.includes(c) ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelCls}>Mots-clés (séparés par des virgules)</label>
              <input className={inputCls} placeholder="pharmacie, garde, urgence" value={motsCles} onChange={(e) => setMotsCles(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Description</label>
              <textarea className={inputCls} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="flex items-center justify-between">
              <label className={labelCls + ' mb-0'}>Statut actuel</label>
              <button
                type="button"
                onClick={() => { setDirty(true); setStatutOuverture((v) => !v); }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${statutOuverture ? 'bg-primary/10 text-primary' : 'bg-gray-200 text-gray-600'}`}
              >
                {statutOuverture ? 'Ouvert' : 'Fermé'}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Contact & localisation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Téléphone</label>
              <input className={inputCls} value={telephone} onChange={(e) => setTelephone(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>WhatsApp</label>
              <input className={inputCls} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Site web</label>
              <input className={inputCls} placeholder="https://" value={siteWeb} onChange={(e) => setSiteWeb(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Adresse</label>
              <input className={inputCls} value={adresse} onChange={(e) => setAdresse(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Latitude</label>
              <input className={inputCls} type="number" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Longitude</label>
              <input className={inputCls} type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
            </div>
          </div>

          <h3 className="text-sm font-semibold text-gray-700 mt-6 mb-3">Réseaux sociaux</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RESEAUX.map((r) => (
              <div key={r.key}>
                <label className={labelCls}>{r.label}</label>
                <input
                  className={inputCls}
                  placeholder={`https://${r.key}.com/...`}
                  value={reseaux[r.key] || ''}
                  onChange={(e) => setReseaux((prev) => ({ ...prev, [r.key]: e.target.value }))}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="font-bold text-gray-900 mb-4">Horaires d'ouverture</h2>
          <div className="space-y-2">
            {JOURS.map((j) => {
              const h = horaires[j.key];
              return (
                <div key={j.key} className="flex items-center gap-3">
                  <span className="w-24 text-xs font-semibold text-gray-500">{j.label}</span>
                  <input
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-center"
                    placeholder="08:00"
                    value={h?.ouvert || ''}
                    onChange={(e) => updateHoraire(j.key, 'ouvert', e.target.value)}
                  />
                  <span className="text-gray-400">—</span>
                  <input
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-center"
                    placeholder="18:00"
                    value={h?.ferme || ''}
                    onChange={(e) => updateHoraire(j.key, 'ferme', e.target.value)}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors disabled:opacity-60"
        >
          {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
        </button>
      </form>
    </div>
  );
}
