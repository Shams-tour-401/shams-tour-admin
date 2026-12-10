// src/pages/Activites.jsx
import { useEffect, useState, useMemo } from 'react';
import { activitesService } from '../services/activites';
import { lieuxService } from '../services/lieux';
import { photosService } from '../services/photos'; 
import { useAuth } from '../context/AuthContext';
import monGif from '../assets/back_activite.gif'; 

export default function Activites() {
  const [activites, setActivites] = useState([]);
  const [lieux, setLieux] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [modalOuvert, setModalOuvert] = useState(false);
  const [activiteEnEdition, setActiviteEnEdition] = useState(null);
  const [photoModal, setPhotoModal] = useState(null); 
  const { user } = useAuth();
  const estAdmin = user?.role === 'administrateur';
  const [hoverBtn, setHoverBtn] = useState(null);

  // ÉTAT POUR LA MODALE DE DÉSACTIVATION
  const [activiteADesactiver, setActiviteADesactiver] = useState(null);

  const [recherche, setRecherche] = useState('');
  const [filtreCategorie, setFiltreCategorie] = useState('');
  const [filtreDuree, setFiltreDuree] = useState('');
  const [filtreAge, setFiltreAge] = useState('');

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      setLoading(true);
      const [acts, lxs] = await Promise.all([
        activitesService.getAll(),
        lieuxService.getAll()
      ]);
      setActivites(acts);
      setLieux(lxs);
    } catch (error) {
      console.error('Erreur chargement :', error);
      setErreur('Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  const ouvrirModalCreation = () => {
    setActiviteEnEdition(null);
    setModalOuvert(true);
  };

  const ouvrirModalEdition = (activite) => {
    setActiviteEnEdition(activite);
    setModalOuvert(true);
  };

  const fermerModal = () => {
    setModalOuvert(false);
    setActiviteEnEdition(null);
  };

  const sauvegarder = async (data) => {
    try {
      if (activiteEnEdition) {
        await activitesService.update(activiteEnEdition.id, data);
      } else {
        await activitesService.create(data);
      }
      await chargerDonnees();
      fermerModal();
    } catch (error) {
      alert('Erreur : ' + (error.response?.data?.error || error.message));
    }
  };

  const desactiver = async (activite) => {
    try {
      await activitesService.desactiver(activite.id);
      await chargerDonnees();
      setActiviteADesactiver(null);
    } catch (error) {
      alert('Erreur : ' + (error.response?.data?.error || error.message));
    }
  };

  const activitesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return activites.filter((a) => {
      const matchRecherche = 
        terme === '' || 
        (a.nom || '').toLowerCase().includes(terme) || 
        (a.lieu_nom || '').toLowerCase().includes(terme);

      const matchCategorie = filtreCategorie === '' || a.categorie === filtreCategorie;

      let matchDuree = true;
      if (filtreDuree === 'court') matchDuree = a.duree_min < 60;
      else if (filtreDuree === 'moyen') matchDuree = a.duree_min >= 60 && a.duree_min <= 180;
      else if (filtreDuree === 'long') matchDuree = a.duree_min > 180;

      const matchAge = filtreAge === '' || a.age_min <= parseInt(filtreAge);

      return matchRecherche && matchCategorie && matchDuree && matchAge;
    });
  }, [activites, recherche, filtreCategorie, filtreDuree, filtreAge]);

  const reinitialiserFiltres = () => {
    setRecherche('');
    setFiltreCategorie('');
    setFiltreDuree('');
    setFiltreAge('');
  };

  if (loading) return <div style={styles.loading}>Chargement...</div>;
  if (erreur) return <div style={styles.erreur}>{erreur}</div>;

  return (
    <div>
      <div style={styles.barreActions}>
        <div>
          <h2 style={styles.titre}>
            Total activités ({activitesFiltrees.length}
            {activitesFiltrees.length !== activites.length && ` / ${activites.length}`})
          </h2>
          <p style={styles.sousTitre}>Catalogue des activités disponibles</p>
        </div>
        {estAdmin && (
          <button onClick={ouvrirModalCreation} style={styles.btnIconeRond} title="Nouvelle activité">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
              <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4"/>
            </svg>
          </button>
        )}
      </div>

      <div style={styles.barreFiltres}>
        <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="16" height="16" 
            fill="var(--text-muted)" 
            viewBox="0 0 16 16"
            style={{ position: 'absolute', left: '12px', pointerEvents: 'none' }}
          >
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"/>
          </svg>
          <input
            type="text"
            placeholder="Rechercher par nom ou lieu..."
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            style={{ ...styles.recherche, paddingLeft: '36px', width: '100%' }}
          />
        </div>

        <select value={filtreCategorie} onChange={(e) => setFiltreCategorie(e.target.value)} style={styles.select}>
          <option value="">Toutes les catégories</option>
          <option value="Nature">Nature</option>
          <option value="Aventure">Aventure</option>
          <option value="Culture">Culture</option>
        </select>

        <select value={filtreDuree} onChange={(e) => setFiltreDuree(e.target.value)} style={styles.select}>
          <option value="">Toutes les durées</option>
          <option value="court">Moins d'1 heure</option>
          <option value="moyen">1h à 3h</option>
          <option value="long">Plus de 3h</option>
        </select>

        <select value={filtreAge} onChange={(e) => setFiltreAge(e.target.value)} style={styles.select}>
          <option value="">Tous les âges</option>
          <option value="0">Dès 0 an</option>
          <option value="3">Dès 3 ans</option>
          <option value="6">Dès 6 ans</option>
          <option value="12">Dès 12 ans</option>
        </select>

        {(recherche || filtreCategorie || filtreDuree || filtreAge) && (
          <button onClick={reinitialiserFiltres} style={styles.btnReset}>
            Réinitialiser
          </button>
        )}
      </div>

      <div style={styles.tableContainer}>
        {activitesFiltrees.length === 0 ? (
          <div style={styles.aucune}>
            {activites.length === 0 ? 'Aucune activité' : 'Aucune activité ne correspond à votre recherche'}
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Nom</th>
                <th style={styles.th}>Catégorie</th>
                <th style={styles.th}>Lieu</th>
                <th style={styles.th}>Durée</th>
                <th style={styles.th}>Âge min.</th>
                <th style={styles.th}>Effectif</th>
                <th style={styles.th}>Prix min.</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {activitesFiltrees.map((a) => (
                <tr key={a.id} style={styles.tr}>
                  <td style={styles.td}><strong>{a.nom}</strong></td>
                  <td style={styles.td}><span style={styles.categorie}>{a.categorie}</span></td>
                  <td style={styles.td}>{a.lieu_nom}</td>
                  <td style={styles.td}>{Math.floor(a.duree_min / 60)}h{a.duree_min % 60 > 0 ? String(a.duree_min % 60).padStart(2, '0') : ''}</td>
                  <td style={styles.td}>{a.age_min} ans</td>
                  <td style={styles.td}>{a.effectif_min} - {a.effectif_max}</td>
                  <td style={styles.td}>
  {a.prix_minimal ? `${Number(a.prix_minimal).toLocaleString('fr-FR')} Ar` : 'Néant'}  {/*  NOUVELLE CELLULE */}
</td>
                  <td style={styles.td}>
                    {estAdmin ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        
                        {/* Bouton Photo (Hover Bleu) */}
                        <button 
                          onClick={() => setPhotoModal(a.id)} 
                          style={{
                            ...styles.btnIcone,
                            ...(hoverBtn === `photo-${a.id}` ? { borderColor: '#2f6fd6', color: '#2f6fd6', backgroundColor: 'rgba(47, 111, 214, 0.1)' } : {})
                          }} 
                          onMouseEnter={() => setHoverBtn(`photo-${a.id}`)}
                          onMouseLeave={() => setHoverBtn(null)}
                          title="Gérer les photos"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M15 12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h1.172a3 3 0 0 0 2.12-.879l.83-.828A1 1 0 0 1 6.827 3h2.344a1 1 0 0 1 .707.293l.828.828A3 3 0 0 0 12.828 5H14a1 1 0 0 1 1 1zM2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4z"/>
                            <path d="M8 11a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5m0 1a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 6.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0"/>
                          </svg>
                        </button>

                        {/* Bouton Modifier (Hover Vert) */}
                        <button 
                          onClick={() => ouvrirModalEdition(a)} 
                          style={{
                            ...styles.btnIcone,
                            ...(hoverBtn === `modifier-${a.id}` ? { borderColor: '#16a34a', color: '#16a34a', backgroundColor: 'rgba(22, 163, 74, 0.1)' } : {})
                          }}
                          onMouseEnter={() => setHoverBtn(`modifier-${a.id}`)}
                          onMouseLeave={() => setHoverBtn(null)}
                          title="Modifier"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                          </svg>
                        </button>

                        {/* Bouton Désactiver (Hover Rouge) */}
                        <button 
                          onClick={() => setActiviteADesactiver(a)} 
                          style={{
                            ...styles.btnIcone,
                            ...(hoverBtn === `desactiver-${a.id}` ? { borderColor: '#C0392B', color: '#C0392B', backgroundColor: 'rgba(192, 57, 43, 0.1)' } : {})
                          }}
                          onMouseEnter={() => setHoverBtn(`desactiver-${a.id}`)}
                          onMouseLeave={() => setHoverBtn(null)}
                          title="Désactiver"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                          </svg>
                        </button>
                      </div>
                    ) : (
                      <span style={styles.lectureSeule}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" style={{ marginRight: '4px', verticalAlign: 'text-bottom' }}>
                          <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                          <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                        </svg>
                        Consultation
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOuvert && (
        <ModalActivite
          activite={activiteEnEdition}
          lieux={lieux}
          onSave={sauvegarder}
          onClose={fermerModal}
        />
      )}

      {photoModal && (
        <ModalPhotos 
          activiteId={photoModal} 
          onClose={() => setPhotoModal(null)} 
        />
      )}

      {activiteADesactiver && (
        <ModalDesactivation
          activite={activiteADesactiver}
          onConfirm={() => desactiver(activiteADesactiver)}
          onCancel={() => setActiviteADesactiver(null)}
        />
      )}
    </div> 
  );
}

// ============ NOUVELLE MODALE DE CONFIRMATION ============
function ModalDesactivation({ activite, onConfirm, onCancel }) {
  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalConfirm}>
        <div style={styles.modalConfirmHeader}>
          <h3 style={styles.modalConfirmTitre}>⚠️ Confirmer la désactivation</h3>
        </div>
        <div style={styles.modalConfirmBody}>
          <p style={styles.modalConfirmTexte}>
            Voulez-vous vraiment désactiver l'activité <strong>"{activite.nom}"</strong> ?
          </p>
          <p style={styles.modalConfirmAvert}>
            Les circuits qui utilisent cette activité seront marqués "à réviser".
          </p>
        </div>
        <div style={styles.modalConfirmFooter}>
          <button type="button" onClick={onCancel} style={styles.btnSecondaire}>
            Annuler
          </button>
          <button type="button" onClick={onConfirm} style={styles.btnDanger}>
            🗑️ Désactiver
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ MODAL ACTIVITE ============
function ModalActivite({ activite, lieux, onSave, onClose }) {
  const [form, setForm] = useState({
    nom: activite?.nom || '',
    description: activite?.description || '',
    categorie: activite?.categorie || 'Nature',
    lieu_id: activite?.lieu_id || (lieux[0]?.id || ''),
    duree_min: activite?.duree_min || 120,
    creneaux: activite?.creneaux || '08:00',
    age_min: activite?.age_min || 0,
    age_max: activite?.age_max || '',
    effectif_min: activite?.effectif_min || 1,
    effectif_max: activite?.effectif_max || 12,
    dependance_meteo: activite?.dependance_meteo || 0,
    inclus: activite?.inclus || '',
    non_inclus: activite?.non_inclus || '',
    prix_minimal: activite?.prix_minimal || '' 
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 1 : 0) : value
    }));
  };

const handleSubmit = (e) => {
  e.preventDefault();
  const payload = {
    ...form,
    prix_minimal: form.prix_minimal ? parseInt(form.prix_minimal) : null  // Conversion
  };
  onSave(payload);
};

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h3>{activite ? 'Modifier' : 'Nouvelle'} activité</h3>
          <button onClick={onClose} style={styles.btnFermer}>✕</button>
        </div>
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGrid}>
            <div style={styles.field}>
              <label style={styles.label}>Nom *</label>
              <input type="text" name="nom" value={form.nom} onChange={handleChange} required style={styles.input} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Catégorie</label>
              <select name="categorie" value={form.categorie} onChange={handleChange} style={styles.input}>
                <option value="Nature">Nature</option>
                <option value="Aventure">Aventure</option>
                <option value="Culture">Culture</option>
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Lieu *</label>
              <select name="lieu_id" value={form.lieu_id} onChange={handleChange} required style={styles.input}>
                {lieux.map(l => <option key={l.id} value={l.id}>{l.nom}</option>)}
              </select>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Durée (minutes) *</label>
              <input type="number" name="duree_min" value={form.duree_min} onChange={handleChange} required style={styles.input} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Âge minimum</label>
              <input type="number" name="age_min" value={form.age_min} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Effectif min</label>
              <input type="number" name="effectif_min" value={form.effectif_min} onChange={handleChange} style={styles.input} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Effectif max</label>
              <input type="number" name="effectif_max" value={form.effectif_max} onChange={handleChange} style={styles.input} />
            </div>

            {/*  NOUVEAU CHAMP PRIX MINIMAL */}
<div style={styles.field}>
  <label style={styles.label}>Prix minimal (Ar) - Optionnel</label>
  <input 
    type="number" 
    name="prix_minimal" 
    value={form.prix_minimal} 
    onChange={handleChange} 
    placeholder="Ex: 500000 (laisser vide si aucun)"
    style={styles.input} 
  />
</div>
            <div style={styles.field}>
              <label style={styles.label}>
                <input type="checkbox" name="dependance_meteo" checked={form.dependance_meteo === 1} onChange={handleChange} />
                {' '}Dépend de la météo
              </label>
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows="3" style={styles.textarea} />
          </div>

          <div style={styles.formGrid}>
            <div style={styles.field}>
              <label style={styles.label}>Inclus</label>
              <textarea name="inclus" value={form.inclus} onChange={handleChange} rows="2" placeholder="Guide, transport..." style={styles.textarea} />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Non inclus</label>
              <textarea name="non_inclus" value={form.non_inclus} onChange={handleChange} rows="2" placeholder="Repas, boissons..." style={styles.textarea} />
            </div>
          </div>

          <div style={styles.modalFooter}>
            <button type="button" onClick={onClose} style={styles.btnSecondaire}>Annuler</button>
            <button type="submit" style={styles.btnPrimaire}>{activite ? 'Enregistrer' : 'Créer'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============ MODAL PHOTOS ============
function ModalPhotos({ activiteId, onClose }) {
  const [photosExistantes, setPhotosExistantes] = useState([]); 
  const [photosNouvelles, setPhotosNouvelles] = useState([]); 
  const [uploading, setUploading] = useState(false);
  const [photoAgrandie, setPhotoAgrandie] = useState(null);
  const [photoASupprimer, setPhotoASupprimer] = useState(null);

  const chargerPhotos = async () => {
    try {
      const data = await photosService.getByActivite(activiteId);
      setPhotosExistantes(data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { chargerPhotos(); }, [activiteId]);

  const handleSelectionFichiers = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    const nouvellesPhotos = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));
    setPhotosNouvelles(prev => [...prev, ...nouvellesPhotos]);
  };

  const retirerPhotoNouvelle = (index) => {
    setPhotosNouvelles(prev => prev.filter((_, i) => i !== index));
  };

  const demanderSuppression = (photo) => {
    setPhotoASupprimer(photo);
  };

  const confirmerSuppression = async () => {
    if (!photoASupprimer) return;
    try {
      await photosService.delete(photoASupprimer.id);
      await chargerPhotos();
      setPhotoASupprimer(null);
    } catch (error) {
      alert("Erreur lors de la suppression");
    }
  };

  const enregistrerPhotos = async () => {
    if (photosNouvelles.length === 0) return;
    const formData = new FormData();
    photosNouvelles.forEach(photo => {
      formData.append('photos', photo.file);
    });

    try {
      setUploading(true);
      await photosService.upload(activiteId, formData);
      setPhotosNouvelles([]); 
      await chargerPhotos(); 
    } catch (error) {
      alert('Erreur lors de l\'enregistrement des photos');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={styles.modalOverlay}>
      <div style={{...styles.modal, maxWidth: '1000px', width: '95%'}}>
        <div style={styles.modalHeader}>
          <h3>📸 Galerie de l'activité</h3>
          <button onClick={onClose} style={styles.btnFermer}>✕</button>
        </div>
        <div style={{ padding: '30px' }}>
          <div style={{ marginBottom: '30px', textAlign: 'center' }}>
            <label style={{ 
              ...styles.btnSecondaire, 
              display: 'inline-block', 
              cursor: 'pointer', 
              border: '2px dashed #C0392B', 
              color: '#C0392B',
              padding: '15px 30px',
              fontSize: '16px'
            }}>
              ➕ Cliquez ici pour sélectionner des photos
              <input type="file" multiple accept="image/*" onChange={handleSelectionFichiers} style={{ display: 'none' }} />
            </label>
          </div>

          {photosNouvelles.length > 0 && (
            <div style={{ marginBottom: '40px', padding: '20px', backgroundColor: 'var(--bg-soft)', borderRadius: '8px' }}>
              <h4 style={{ marginBottom: '15px', color: '#E67E22', fontSize: '18px' }}>
                Photos en attente d'enregistrement ({photosNouvelles.length})
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px', marginBottom: '20px' }}>
                {photosNouvelles.map((p, index) => (
                  <div key={index} style={{ position: 'relative' }}>
                    <img src={p.preview} alt="preview" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }} />
                    <button onClick={() => retirerPhotoNouvelle(index)} style={{ position: 'absolute', top: 10, right: 10, background: '#E74C3C', color: 'white', border: 'none', borderRadius: '50%', width: '30px', height: '30px', cursor: 'pointer', fontSize: '14px' }}>✕</button>
                  </div>
                ))}
              </div>
              <button onClick={enregistrerPhotos} disabled={uploading} style={{ ...styles.btnPrimaire, width: '100%', backgroundColor: '#27AE60', padding: '15px', fontSize: '16px' }}>
                {uploading ? '⏳ Enregistrement en cours...' : '💾 Enregistrer toutes ces photos'}
              </button>
            </div>
          )}

          <h4 style={{ marginBottom: '15px', borderBottom: '2px solid var(--border)', paddingBottom: '10px', fontSize: '18px', color: 'var(--text-primary)' }}>
            Photos actuelles ({photosExistantes.length})
          </h4>
          
          {photosExistantes.length === 0 ? (
            <p style={{...styles.lectureSeule, textAlign: 'center', padding: '20px'}}>Aucune photo enregistrée pour cette activité.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '15px' }}>
              {photosExistantes.map(p => (
                <div key={p.id} style={{ position: 'relative' }}>
                  <img src={p.url} alt="activité" style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border)' }} />
                  
                  {/* Bouton Voir en grand (Hover Bleu) */}
                  <button 
                    onClick={() => setPhotoAgrandie(p.url)} 
                    style={{ 
                      position: 'absolute', bottom: 10, left: 10, 
                      background: 'rgba(0,0,0,0.6)', color: 'white', 
                      border: 'none', borderRadius: '50%', width: '35px', height: '35px', 
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.2s ease'
                    }} 
                    title="Voir en grand"
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#2f6fd6'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.6)'}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                      <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                    </svg>
                  </button>

                  {/* Bouton Supprimer (Hover Rouge) */}
                  <button 
                    onClick={() => demanderSuppression(p)} 
                    style={{ 
                      position: 'absolute', top: 10, right: 10, 
                      background: '#E74C3C', color: 'white', 
                      border: 'none', borderRadius: '50%', width: '32px', height: '32px', 
                      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.2s ease'
                    }} 
                    title="Supprimer la photo"
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#c0392b'; e.currentTarget.style.transform = 'scale(1.1)' }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#E74C3C'; e.currentTarget.style.transform = 'scale(1)' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                      <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {photoAgrandie && (
        <div style={styles.modalOverlayFull}>
          <button onClick={() => setPhotoAgrandie(null)} style={{ position: 'absolute', top: 20, right: 30, background: 'transparent', border: 'none', color: 'white', fontSize: '40px', cursor: 'pointer', zIndex: 10 }}>✕</button>
          <img src={photoAgrandie} alt="Aperçu" style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain', borderRadius: '8px' }} />
        </div>
      )}

      {/* MODALE DE CONFIRMATION DE SUPPRESSION DE PHOTO */}
      {photoASupprimer && (
        <div style={{
          position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3000, borderRadius: '8px'
        }}>
          <div style={{
            backgroundColor: 'var(--bg-surface)', padding: '24px', borderRadius: '12px',
            maxWidth: '350px', width: '90%', textAlign: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
          }}>
            <div style={{ color: '#E74C3C', marginBottom: '12px', display: 'flex', justifyContent: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/>
              </svg>
            </div>
            <h3 style={{ margin: '0 0 8px', color: 'var(--text-primary)', fontSize: '18px' }}>Supprimer cette photo ?</h3>
            <p style={{ margin: '0 0 20px', color: 'var(--text-muted)', fontSize: '14px' }}>
              Cette action est définitive et ne peut pas être annulée.
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button 
                onClick={() => setPhotoASupprimer(null)} 
                style={{ ...styles.btnSecondaire, flex: 1 }}
              >
                Annuler
              </button>
              <button 
                onClick={confirmerSuppression} 
                style={{ ...styles.btnDanger, flex: 1, backgroundColor: '#E74C3C' }}
              >
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ STYLES (avec variables CSS) ============
const styles = {
  loading: { padding: '40px', textAlign: 'center', color: 'var(--text-muted)' },
  erreur: { padding: '20px', backgroundColor: '#FADBD8', color: '#C0392B', borderRadius: '8px', textAlign: 'center' },
  barreActions: {
    backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), var(--bg-gif-activites)', 
    backgroundSize: 'cover', 
    backgroundPosition: 'center', 
    backgroundRepeat: 'no-repeat', 
    padding: '20px 24px', 
    borderRadius: '8px',
    marginBottom: '16px', 
    display: 'flex', 
    justifyContent: 'space-between',
    alignItems: 'center', 
    boxShadow: '0 2px 4px var(--shadow)',
    transition: 'background-image 0.3s ease-in-out' 
  },
  titre: { 
    fontSize: '20px', 
    color: '#ffffff', 
    textShadow: '1px 1px 3px rgba(0,0,0,0.8)' 
  },
  sousTitre: { 
    fontSize: '13px', 
    color: '#f0f0f0', 
    marginTop: '4px',
    textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
  },
  btnPrimaire: {
    padding: '10px 20px', backgroundColor: '#C0392B', color: 'white',
    border: 'none', borderRadius: '4px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
  },
  btnIconeRond: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    backgroundColor: '#C0392B',
    color: 'white',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
    transition: 'transform 0.1s ease',
  },
  btnSecondaire: {
    padding: '10px 20px', backgroundColor: 'var(--bg-soft)', color: 'var(--text-primary)',
    border: '1px solid var(--border)', borderRadius: '4px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
  },
  btnDanger: {
    padding: '10px 20px', backgroundColor: '#C0392B', color: 'white',
    border: 'none', borderRadius: '4px', fontSize: '14px', fontWeight: '600', cursor: 'pointer'
  },
  barreFiltres: {
    backgroundColor: 'var(--bg-bloc)', padding: '16px 20px', borderRadius: '8px',
    marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center',
    flexWrap: 'wrap', boxShadow: '0 2px 4px var(--shadow)'
  },
  recherche: {
    flex: 1, minWidth: '250px', padding: '8px 12px',
    border: '1px solid var(--border)', borderRadius: '4px', fontSize: '14px', outline: 'none',
    backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)'
  },
  select: {
    padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '400px',
    fontSize: '13px', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', cursor: 'pointer'
  },
  btnReset: {
    padding: '8px 16px', backgroundColor: 'var(--bg-soft)', color: 'var(--text-primary)',
    border: '1px solid var(--border)', borderRadius: '4px', fontSize: '13px', fontWeight: '600', cursor: 'pointer'
  },
  tableContainer: {
    backgroundColor: 'var(--bg-surface)', borderRadius: '8px', overflow: 'hidden',
    boxShadow: '0 2px 4px var(--shadow)'
  },
  aucune: { padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: 'var(--bg-soft)' },
  th: {
    padding: '12px', textAlign: 'left', fontSize: '12px', color: 'var(--text-muted)',
    fontWeight: '600', textTransform: 'uppercase', borderBottom: '2px solid var(--border)'
  },
  tr: { borderBottom: '1px solid var(--border)' },
  td: { padding: '12px', fontSize: '13px', color: 'var(--text-secondary)' },
  categorie: {
    display: 'inline-block', padding: '3px 10px', backgroundColor: 'var(--bg-soft)',
    borderRadius: '12px', fontSize: '11px', fontWeight: '600', color: 'var(--text-primary)'
  },
  btnIcone: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    padding: 0, 
    backgroundColor: 'transparent',
    border: '1px solid var(--border)', 
    borderRadius: '6px', 
    cursor: 'pointer', 
    color: 'var(--text-primary)',
    transition: 'all 0.2s ease-in-out'
  },
  modalOverlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
  },
  modalOverlayFull: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.9)', display: 'flex',
    alignItems: 'center', justifyContent: 'center', zIndex: 2000
  },
  modal: {
    backgroundColor: 'var(--bg-surface)', borderRadius: '8px', width: '100%',
    maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto'
  },
  modalHeader: {
    padding: '20px 24px', borderBottom: '1px solid var(--border)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
  },
  btnFermer: { background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' },
  form: { padding: '24px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '6px' },
  input: {
    padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '4px',
    fontSize: '14px', outline: 'none', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)'
  },
  textarea: {
    padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '4px',
    fontSize: '14px', outline: 'none', fontFamily: 'inherit', resize: 'vertical',
    backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)'
  },
  modalFooter: {
    padding: '16px 24px', borderTop: '1px solid var(--border)',
    display: 'flex', justifyContent: 'flex-end', gap: '12px'
  },
  lectureSeule: { fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' },
  modalConfirm: {
    backgroundColor: 'var(--bg-surface)', borderRadius: '8px', width: '100%',
    maxWidth: '450px', overflow: 'hidden'
  },
  modalConfirmHeader: {
    padding: '20px 24px', borderBottom: '1px solid var(--border)',
    backgroundColor: 'var(--bg-soft)'
  },
  modalConfirmTitre: {
    margin: 0, fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)'
  },
  modalConfirmBody: {
    padding: '24px'
  },
  modalConfirmTexte: {
    margin: '0 0 12px', fontSize: '14px', color: 'var(--text-primary)', lineHeight: '1.6'
  },
  modalConfirmAvert: {
    margin: 0, fontSize: '13px', color: '#b45309', fontStyle: 'italic'
  },
  modalConfirmFooter: {
    padding: '16px 24px', borderTop: '1px solid var(--border)',
    display: 'flex', justifyContent: 'flex-end', gap: '12px',
    backgroundColor: 'var(--bg-soft)'
  }
};
