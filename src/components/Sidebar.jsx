// src/components/Sidebar.jsx
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import {
  LayoutDashboard, ClipboardList, Target, Map, Banknote,
  Users, MapPin, MapPinned, UserCog, Bus, X, Settings, Power 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
//  Keyframes externalisées (déclarées une seule fois)
const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(12px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
`;

const spinDashed = keyframes`
  to { transform: rotate(360deg); }
`;

export default function Sidebar({ closeMenu }) {
  const { user, logout } = useAuth();
  const estAdmin = user?.role === 'administrateur';
  
  //  MODALE DE DÉCONNEXION
  const [modalDeconnexion, setModalDeconnexion] = useState(false);

  const menuItems = [
    { path: '/dashboard',    label: 'Tableau de bord', Icon: LayoutDashboard, adminSeul: false },
    { path: '/demandes',     label: 'Demandes',        Icon: ClipboardList,   adminSeul: false },
    { path: '/activites',    label: 'Activités',       Icon: Target,          adminSeul: false },
    { path: '/circuits',     label: 'Circuits',        Icon: Map,             adminSeul: false },
    { path: '/tarifs',       label: 'Tarifs',          Icon: Banknote,        adminSeul: false },
    { path: '/prestataires', label: 'Prestataires',    Icon: Users,           adminSeul: false },
    { path: '/destinations', label: 'Destinations',    Icon: MapPin,          adminSeul: false },
    { path: '/lieux',        label: 'Lieux',           Icon: MapPinned,       adminSeul: false },
    { path: '/utilisateurs', label: 'Utilisateurs',    Icon: UserCog,         adminSeul: true  },
    { path: '/trajets',      label: 'Trajets',         Icon: Bus,             adminSeul: false },
    { path: '/compte',       label: 'Mon compte',      Icon: Settings,        adminSeul: false  }, 
  ];

  const menuFiltre = estAdmin ? menuItems : menuItems.filter(i => !i.adminSeul);

  const initiales = (user?.nom_complet || '?')
    .split(' ').filter(Boolean).slice(0, 2)
    .map(m => m[0].toUpperCase()).join('');

  //  GESTION DE LA CONFIRMATION
  const confirmerDeconnexion = () => {
    setModalDeconnexion(false);
    logout();
  };

  return (
    <>
      <Aside>
<Brand>
  <Logo src="/assets/logo.webp" alt="Logo Shams Tour" />
  <div>
    <BrandName>SHAMS TOUR</BrandName>
    <BrandSub>Administration</BrandSub>
  </div>
  <CloseButtonMobile type="button" onClick={closeMenu} aria-label="Fermer le menu">
    <X size={20} />
  </CloseButtonMobile>
</Brand>
        <Nav aria-label="Navigation principale">
          {menuFiltre.map(({ path, label, Icon }) => (
            <NavItem key={path} to={path} onClick={closeMenu}>
              <Icon size={28} strokeWidth={4} />
              <span>{label}</span>
            </NavItem>
          ))}
        </Nav>

<Footer>
  <PowerButton
    type="button"
    onClick={() => setModalDeconnexion(true)}
    title="Déconnexion"
    aria-label="Déconnexion"
  >
    <PowerIcon size={18} strokeWidth={2.5} />
  </PowerButton>
</Footer>
      </Aside>

      {/*  MODALE DE CONFIRMATION */}
{modalDeconnexion && (
  <ModalOverlay onClick={() => setModalDeconnexion(false)}>
    <ModalBox onClick={(e) => e.stopPropagation()}>
      <ModalContent>
        <ModalIconWrap>
          <PowerIcon size={28} strokeWidth={2.5} />
        </ModalIconWrap>

        <ModalTitle>Déconnexion</ModalTitle>
        <ModalMessage>
          Vous êtes sur le point de quitter votre session.
          <br />
          Voulez-vous continuer ?
        </ModalMessage>

        <ModalActions>
          <BtnSecondary onClick={() => setModalDeconnexion(false)}>
            Rester connecté
          </BtnSecondary>
          <BtnDanger onClick={confirmerDeconnexion}>
            Se déconnecter
          </BtnDanger>
        </ModalActions>
      </ModalContent>
    </ModalBox>
  </ModalOverlay>
)}
    </>
  );
}

/* ---------------------- Styles ---------------------- */

const Aside = styled.aside`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, var(--side-bg) 0%, var(--side-bg-deep) 100%);
  color: var(--side-text);
  border-right: 1px solid var(--side-line);
  font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif;
  -webkit-font-smoothing: antialiased;
  position: relative;
  z-index: 100;
  overflow: hidden;
  transition: background-color 0.3s ease, border-color 0.3s ease;

  &, & *, & *::before, & *::after { box-sizing: border-box; }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 18px;
  border-bottom: 1px solid var(--side-line);
  position: relative;
  flex-shrink: 0;
`;

const Logo = styled.img`
  width: 56px;
  height: 56px;
  flex-shrink: 0;
  object-fit: contain;
  background: #fff;
  border-radius: 12px;
  padding: 5px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
`;

const BrandName = styled.div`
  font-size: 15px; font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--side-text);
`;

const BrandSub = styled.div`
  margin-top: 1px;
  font-size: 12px;
  color: var(--side-text-soft);
`;

const CloseButtonMobile = styled.button`
  display: none;
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--side-text-soft);
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;

  &:hover { color: var(--side-text); background: var(--side-hover); }

  @media (max-width: 1024px) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
`;

const Nav = styled.nav`
  flex: 1;
  display: flex; flex-direction: column;
  gap: 2px;
  padding: 12px;
  overflow-y: auto;
  
  &::-webkit-scrollbar { width: 6px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.25); border-radius: 3px; }
  &::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.4); }
`;

const NavItem = styled(NavLink)`
  display: flex; align-items: center; gap: 12px;
  padding: 10px 12px;
  font-size: 14px; font-weight: 500;
  color: var(--side-text-soft);
  text-decoration: none;
  border-radius: 10px;
  transition: background-color .15s ease, color .15s ease;

  svg { flex-shrink: 0; color: var(--side-text-soft); transition: color .15s ease; }

  &:hover { background: var(--side-hover); color: var(--side-text); svg { color: var(--side-text); } }

&.active {
  color: var(--side-text);
  font-weight: 700;
  background: var(--side-active);
  border: 2px solid #fff;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.15);
  svg { color: var(--side-text); }
}

  &:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(255,255,255,.45); }
`;

const Footer = styled.div`
  padding: 14px 12px 16px;
  border-top: 1px solid var(--side-line);
  background: rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
`;

const UserBox = styled.div`
  display: flex; align-items: center; gap: 10px;
  padding: 0 4px; margin-bottom: 12px;
`;

const Avatar = styled.div`
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
  font-size: 13px; font-weight: 700;
  color: var(--side-bg);
  background: #fff;
  border: 2px solid var(--side-line);
  border-radius: 50%;
`;

const UserText = styled.div`min-width: 0;`;

const UserName = styled.div`
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 13px; font-weight: 600; color: var(--side-text);
`;

/* ---------------------- Styles de la modale ---------------------- */

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  animation: ${fadeIn} 0.2s ease-out;
`;

const ModalBox = styled.div`
  background: var(--bg-surface);
  border-radius: 20px;
  width: 100%;
  max-width: 400px;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.35),
    0 0 0 1px rgba(255, 255, 255, 0.05);
  animation: ${slideUp} 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
`;


const ModalTitle = styled.h3`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary);
`;







const BtnSecondary = styled.button`
  padding: 10px 18px;
  background: var(--bg-surface);
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: 8px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--bg-soft);
  }
`;

/* ---------- Footer avec bouton power ---------- */
const Footer = styled.div`
  padding: 14px 12px 16px;
  border-top: 1px solid var(--side-line);
  background: rgba(0, 0, 0, 0.18);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const UserBox = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  padding: 0 4px;
`;

const Avatar = styled.div`
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--side-bg);
  background: #fff;
  border: 2px solid var(--side-line);
  border-radius: 50%;
`;

const UserText = styled.div`
  min-width: 0;
  flex: 1;
`;

const UserName = styled.div`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
  color: var(--side-text);
`;

/* ✅ Bouton power circulaire */
const PowerButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  padding: 0;
  background: rgba(255, 255, 255, 0.08);
  color: var(--side-text-soft);
  border: 1px solid var(--side-line);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #dc2626;
    border-color: #dc2626;
    color: #fff;
    transform: rotate(15deg) scale(1.05);
    box-shadow: 0 4px 12px rgba(220, 38, 38, 0.4);
  }

  &:active {
    transform: rotate(15deg) scale(0.95);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.4);
  }
`;

const PowerIcon = styled(Power)``;

/* ---------- Modale moderne ---------- */
const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  animation: fadeIn 0.2s ease-out;

  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
`;

const ModalBox = styled.div`
  background: var(--bg-surface);
  border-radius: 20px;
  width: 100%;
  max-width: 400px;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.35),
    0 0 0 1px rgba(255, 255, 255, 0.05);
  animation: slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(12px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0) scale(1); }
  }
`;

const ModalContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 28px 24px;
`;

const ModalIconWrap = styled.div`
  width: 68px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  color: #dc2626;
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  border-radius: 50%;
  box-shadow: 0 8px 20px rgba(220, 38, 38, 0.2);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 50%;
    border: 2px dashed rgba(220, 38, 38, 0.25);
    animation: ${spinDashed} 8s linear infinite;
  }
`;

const ModalTitle = styled.h3`
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  letter-spacing: -0.01em;
`;

const ModalMessage = styled.p`
  margin: 0 0 24px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-muted);
  max-width: 300px;
`;

const ModalActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
`;

const BtnSecondary = styled.button`
  padding: 12px 18px;
  width: 100%;
  background: var(--bg-soft);
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: 10px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: var(--bg-surface);
    border-color: var(--text-muted);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.08);
  }
`;

const BtnDanger = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 18px;
  width: 100%;
  background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
  color: #fff;
  border: none;
  border-radius: 10px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);

  &:hover {
    background: linear-gradient(135deg, #b91c1c 0%, #991b1b 100%);
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(220, 38, 38, 0.4);
  }

  &:active {
    transform: translateY(0);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.4);
  }
`;

const BtnDanger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 18px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background: var(--accent-hover);
  }
`;
