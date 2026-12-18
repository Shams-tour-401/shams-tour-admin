// src/pages/Demandes.jsx
import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { demandesService } from '../services/demandes';

export default function Demandes() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState('');
  const [hoverVoir, setHoverVoir] = useState(null);
  const [hoverSupprimer, setHoverSupprimer] = useState(null);

  // Modal de confirmation
  const [modalSuppression, setModalSuppression] = useState(null); // { id, reference, nom_client }
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [erreurSuppression, setErreurSuppression] = useState('');

  // Filtres
  const [filtreStatut, setFiltreStatut] = useState('');
  const [recherche, setRecherche] = useState('');
  const [filtreDate, setFiltreDate] = useState('');

  useEffect(() => {
    chargerDemandes();
  }, []);

  const chargerDemandes = async () => {
    try {
      setLoading(true);
      setErreur('');
      const data = await demandesService.getAll();
      setDemandes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(
        'Erreur chargement demandes :',
        error.response?.data || error.message
      );
      setErreur('Impossible de charger les demandes.');
    } finally {
      setLoading(false);
    }
  };

  //  FILTRAGE INSTANTANÉ AVEC useMemo
  const demandesFiltrees = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return demandes.filter((d) => {
      const matchStatut = filtreStatut === '' || d.statut === filtreStatut;

      const matchRecherche =
        terme === '' ||
        (d.reference || '').toLowerCase().includes(terme) ||
        (d.nom_client || '').toLowerCase().includes(terme) ||
        (d.telephone || '').includes(terme);

      let matchDate = true;
      if (filtreDate) {
        if (!d.date_creation) {
          matchDate = false;
        } else {
          const date = new Date(d.date_creation);
          if (Number.isNaN(date.getTime())) {
            matchDate = false;
          } else {
            const dateCreation = [
              date.getFullYear(),
              String(date.getMonth() + 1).padStart(2, '0'),
              String(date.getDate()).padStart(2, '0'),
            ].join('-');
            matchDate = dateCreation === filtreDate;
          }
        }
      }

      return matchStatut && matchRecherche && matchDate;
    });
  }, [demandes, filtreStatut, recherche, filtreDate]);

  const reinitialiserFiltres = () => {
    setFiltreStatut('');
    setRecherche('');
    setFiltreDate('');
  };

  // ✅ OUVIR LE MODAL DE CONFIRMATION
  const demanderSuppression = (demande) => {
    setErreurSuppression('');
    setModalSuppression({
      id: demande.id,
      reference: demande.reference,
      nom_client: demande.nom_client,
      statut: demande.statut,
    });
  };

  // ✅ FERMER LE MODAL
  const fermerModal = () => {
    if (suppressionEnCours) return;
    setModalSuppression(null);
    setErreurSuppression('');
  };

  // ✅ CONFIRMER LA SUPPRESSION
  const confirmerSuppression = async () => {
    if (!modalSuppression) return;

    try {
      setSuppressionEnCours(true);
      setErreurSuppression('');
      await demandesService.supprimer(modalSuppression.id);

      // Retirer la demande de la liste locale
      setDemandes((prev) => prev.filter((d) => d.id !== modalSuppression.id));
      setModalSuppression(null);
    } catch (error) {
      console.error(
        'Erreur suppression demande :',
        error.response?.data || error.message
      );
      setErreurSuppression(
        error.response?.data?.error ||
          'Impossible de supprimer cette demande.'
      );
    } finally {
      setSuppressionEnCours(false);
    }
  };

  if (loading) {
    return <div style={styles.loading}>Chargement des demandes...</div>;
  }

  if (erreur) {
    return <div style={styles.erreur}>{erreur}</div>;
  }

  return (
    <div>
      {/* Barre de filtres */}
      <div style={styles.filtresBar}>
        <div style={styles.filtresGroupe}>
          <input
            type="text"
            placeholder="🔍 Rechercher (référence, nom, téléphone)"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            style={styles.recherche}
          />

          <select
            value={filtreStatut}
            onChange={(e) => setFiltreStatut(e.target.value)}
            style={styles.select}
          >
            <option value="">Tous les statuts</option>
            <option value="demande_recue">Demande reçue</option>
            <option value="a_contacter">À contacter</option>
            <option value="disponibilites_a_verifier">Dispo. à vérifier</option>
            <option value="proposition_a_valider">Prop. à valider</option>
            <option value="confirmee">Confirmée</option>
            <option value="annulee">Annulée</option>
          </select>

          <input
            type="date"
            value={filtreDate}
            onChange={(e) => setFiltreDate(e.target.value)}
            style={styles.dateInput}
            title="Filtrer par date de réception"
          />

          {(recherche || filtreStatut || filtreDate) && (
            <button
              onClick={reinitialiserFiltres}
              style={styles.btnResetIcone}
              title="Réinitialiser les filtres"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41m-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9"/>
                <path fillRule="evenodd" d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5 5 0 0 0 8 3M3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9z"/>
              </svg>
            </button>
          )}
        </div>

        <div style={styles.compteur}>
          {demandesFiltrees.length} / {demandes.length} demande(s)
        </div>
      </div>

      {/* Tableau */}
      <div style={styles.tableContainer}>
        {demandesFiltrees.length === 0 ? (
          <div style={styles.aucune}>
            {demandes.length === 0
              ? '📭 Aucune demande pour le moment'
              : '🔍 Aucune demande ne correspond à vos filtres'}
          </div>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>Référence</th>
                <th style={styles.th}>Client</th>
                <th style={styles.th}>Téléphone</th>
                <th style={styles.th}>Destination</th>
                <th style={styles.th}>Dates</th>
                <th style={styles.th}>Voyageurs</th>
                <th style={styles.th}>Statut</th>
                <th style={styles.th}>Reçue le</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {demandesFiltrees.map((d) => (
                <tr key={d.id} style={styles.tr}>
                  <td style={styles.td}>
                    <Link to={`/demandes/${d.id}`} style={styles.refLink}>
                      {d.reference}
                    </Link>
                    {d.a_doublon && (
                      <span style={styles.doublonBadge} title="Doublon possible détecté">
                        ⚠️ Doublon
                      </span>
                    )}
                  </td>
                  <td style={styles.td}>{d.nom_client}</td>
                  <td style={styles.td}>{d.telephone}</td>
                  <td style={styles.td}>{d.destination_nom}</td>
                  <td style={styles.td}>
                    {new Date(d.date_depart).toLocaleDateString('fr-FR')}
                    <br />
                    <small style={styles.small}>
                      {d.nombre_jours} jour{d.nombre_jours > 1 ? 's' : ''}
                    </small>
                  </td>
                  <td style={styles.td}>
                    {d.adultes} ad.{d.enfants > 0 ? ` + ${d.enfants} enf.` : ''}
                  </td>
                  <td style={styles.td}>
                    <StatutBadge statut={d.statut} />
                  </td>
                  <td style={styles.td}>
                    {new Date(d.date_creation).toLocaleDateString('fr-FR')}
                    <br />
                    <small style={styles.small}>
                      {new Date(d.date_creation).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </small>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <Link
                        to={`/demandes/${d.id}`}
                        style={{
                          ...styles.btnVoirIcone,
                          ...(hoverVoir === d.id ? styles.btnVoirIconeHover : {})
                        }}
                        onMouseEnter={() => setHoverVoir(d.id)}
                        onMouseLeave={() => setHoverVoir(null)}
                        title="Voir le détail"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/>
                          <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/>
                        </svg>
                      </Link>

                      {/* ✅ BOUTON SUPPRIMER */}
                      {!['confirmee', 'annulee'].includes(d.statut) && (
                        <button
                          type="button"
                          onClick={() => demanderSuppression(d)}
                          style={{
                            ...styles.btnSupprimerIcone,
                            ...(hoverSupprimer === d.id ? styles.btnSupprimerIconeHover : {})
                          }}
                          onMouseEnter={() => setHoverSupprimer(d.id)}
                          onMouseLeave={() => setHoverSupprimer(null)}
                          title="Supprimer la demande"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ✅ MODAL DE CONFIRMATION DE SUPPRESSION */}
      {modalSuppression && (
        <div style={styles.modalOverlay} onClick={fermerModal}>
          <div
            style={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div style={styles.modalIconeAlerte}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5m.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2"/>
                </svg>
              </div>
              <h3 style={styles.modalTitle}>Supprimer la demande</h3>
            </div>

            <p style={styles.modalTexte}>
              Voulez-vous vraiment supprimer la demande{' '}
              <strong style={styles.modalRef}>{modalSuppression.reference}</strong>{' '}
              de <strong>{modalSuppression.nom_client}</strong> ?
            </p>
            <p style={styles.modalAvertissement}>
              ⚠️ Cette action est <strong>irréversible</strong>. Toutes les
              activités, notes, événements et propositions associés seront
              définitivement supprimés.
            </p>

            {erreurSuppression && (
              <div style={styles.modalErreur}>{erreurSuppression}</div>
            )}

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={fermerModal}
                disabled={suppressionEnCours}
                style={styles.modalBtnAnnuler}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmerSuppression}
                disabled={suppressionEnCours}
                style={{
                  ...styles.modalBtnSupprimer,
                  ...(suppressionEnCours ? styles.modalBtnDisabled : {}),
                }}
              >
                {suppressionEnCours ? 'Suppression...' : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatutBadge({ statut }) {
  const config = {
    'demande_recue': { label: 'Demande reçue', bg: '#3498DB' },
    'a_contacter': { label: 'À contacter', bg: '#E67E22' },
    'disponibilites_a_verifier': { label: 'Dispo. à vérifier', bg: '#F39C12' },
    'proposition_a_valider': { label: 'Prop. à valider', bg: '#9B59B6' },
    'confirmee': { label: 'Confirmée', bg: '#27AE60' },
    'annulee': { label: 'Annulée', bg: '#95A5A6' }
  };

  const c = config[statut] || { label: statut, bg: '#95A5A6' };

  return (
    <span style={{ ...styles.badge, backgroundColor: c.bg }}>
      {c.label}
    </span>
  );
}

const styles = {
  loading: { padding: '40px', textAlign: 'center', color: 'var(--text-muted)' },
  erreur: {
    padding: '20px',
    backgroundColor: '#FADBD8',
    color: '#C0392B',
    borderRadius: '8px',
    textAlign: 'center'
  },
  filtresBar: {
    backgroundColor: 'var(--bg-bloc)',
    padding: '16px 20px',
    borderRadius: '8px',
    marginBottom: '16px',
    boxShadow: '0 2px 4px var(--shadow)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
  filtresGroupe: {
    display: 'flex',
    gap: '12px',
    flex: 1,
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  recherche: {
    flex: 1,
    minWidth: '200px',
    padding: '8px 12px',
    border: '3px solid #0000FF',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: 'var(--bg-surface)',
    color: 'var(--text-primary)'
  },
  select: {
    padding: '8px 12px',
    border: '3px solid #FFA500',
    borderRadius: '14px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: 'var(--bg-surface)',
    color: 'var(--text-primary)',
    cursor: 'pointer'
  },
  dateInput: {
    padding: '8px 12px',
    border: '3px solid #00FF00',
    borderRadius: '14px',
    fontSize: '14px',
    outline: 'none',
    backgroundColor: 'var(--bg-surface)',
    color: 'var(--text-primary)',
    cursor: 'pointer'
  },
  btnResetIcone: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '36px',
    height: '36px',
    padding: 0,
    backgroundColor: 'transparent',
    color: '#C0392B',
    border: '2px solid #C0392B',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out',
    fontWeight: 'bold',
  },
  compteur: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    fontWeight: '600'
  },
  tableContainer: {
    backgroundColor: 'var(--bg-surface)',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 2px 4px var(--shadow)'
  },
  aucune: {
    padding: '60px 20px',
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: '16px'
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { backgroundColor: 'var(--bg-tetetable)', borderBottom: '2px solid #C0392B'},
  th: {
    padding: '12px',
    textAlign: 'left',
    fontSize: '12px',
  color: 'var(--text-on-table-header)',   
  fontWeight: '700',
    textTransform: 'uppercase',
    borderBottom: '2px solid var(--border)'
  },
  tr: {
    borderBottom: '1px solid var(--border)',
    transition: 'background-color 0.15s'
  },
  td: { padding: '12px', fontSize: '13px', color: 'var(--text-secondary)' },
  small: { fontSize: '11px', color: 'var(--text-muted)' },
  refLink: { color: '#C0392B', fontWeight: '600', fontSize: '13px' },
  actionsCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  btnVoirIcone: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    padding: 0,
    backgroundColor: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out'
  },
  btnVoirIconeHover: {
    borderColor: '#16a34a',
    color: '#16a34a',
    backgroundColor: 'rgba(22, 163, 74, 0.1)'
  },
  //  Styles bouton supprimer
  btnSupprimerIcone: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    padding: 0,
    backgroundColor: 'transparent',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease-in-out'
  },
  btnSupprimerIconeHover: {
    borderColor: '#C0392B',
    color: '#C0392B',
    backgroundColor: 'rgba(192, 57, 43, 0.1)'
  },
  badge: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '12px',
    color: 'white',
    fontSize: '11px',
    fontWeight: '600',
    whiteSpace: 'nowrap'
  },
  doublonBadge: {
    display: 'inline-block',
    marginLeft: '8px',
    padding: '2px 8px',
    backgroundColor: '#F39C12',
    color: 'white',
    borderRadius: '10px',
    fontSize: '10px',
    fontWeight: '600',
    cursor: 'help'
  },

  //  Styles modal
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
    animation: 'fadeIn 0.15s ease-out',
  },
  modalContent: {
    backgroundColor: 'var(--bg-surface, #fff)',
    borderRadius: '12px',
    padding: '24px',
    maxWidth: '480px',
    width: '100%',
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.25)',
    animation: 'slideUp 0.2s ease-out',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
  },
  modalIconeAlerte: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: 'rgba(192, 57, 43, 0.12)',
    color: '#C0392B',
    flexShrink: 0,
  },
  modalTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '700',
    color: 'var(--text-primary, #1a1a1a)',
  },
  modalTexte: {
    margin: '0 0 12px 0',
    fontSize: '14px',
    lineHeight: '1.5',
    color: 'var(--text-secondary, #444)',
  },
  modalRef: {
    color: '#C0392B',
    fontWeight: '700',
  },
  modalAvertissement: {
    margin: '0 0 16px 0',
    padding: '10px 12px',
    backgroundColor: '#FEF5E7',
    border: '1px solid #F39C12',
    borderRadius: '8px',
    fontSize: '13px',
    lineHeight: '1.4',
    color: '#7D6608',
  },
  modalErreur: {
    marginBottom: '16px',
    padding: '10px 12px',
    backgroundColor: '#FADBD8',
    border: '1px solid #C0392B',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#C0392B',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
  },
  modalBtnAnnuler: {
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: '600',
    backgroundColor: 'transparent',
    color: 'var(--text-primary, #333)',
    border: '1px solid var(--border, #ccc)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  modalBtnSupprimer: {
    padding: '10px 18px',
    fontSize: '14px',
    fontWeight: '600',
    backgroundColor: '#C0392B',
    color: 'white',
    border: '1px solid #C0392B',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  modalBtnDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
};
