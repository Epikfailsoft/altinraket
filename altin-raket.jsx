import React, { useState, useEffect, createContext, useContext } from 'react';

// ============================================================================
// ALTÍN RAKET - Paddle Court Booking & Player Matching Application
// A clean sports utility app - not a social network
// ============================================================================

// ============================================================================
// MOCK DATA & CONSTANTS
// ============================================================================

const COURTS = [
  { id: 'court-1', name: 'Court 1', surface: 'Glass', indoor: true },
  { id: 'court-2', name: 'Court 2', surface: 'Glass', indoor: true },
  { id: 'court-3', name: 'Court 3', surface: 'Glass', indoor: false },
];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'
];

const SKILL_BANDS = { Beginner: 'C', Intermediate: 'B', Advanced: 'A' };

const MOCK_USERS = [
  { id: 'u1', name: 'Ahmet Yılmaz', rating: 1450, skillBand: 'B', matchesPlayed: 24 },
  { id: 'u2', name: 'Elif Demir', rating: 1580, skillBand: 'A', matchesPlayed: 42 },
  { id: 'u3', name: 'Can Öztürk', rating: 1320, skillBand: 'C', matchesPlayed: 15 },
  { id: 'u4', name: 'Zeynep Kaya', rating: 1490, skillBand: 'B', matchesPlayed: 31 },
  { id: 'u5', name: 'Mert Aksoy', rating: 1610, skillBand: 'A', matchesPlayed: 56 },
  { id: 'u6', name: 'Selin Çelik', rating: 1280, skillBand: 'C', matchesPlayed: 8 },
];

const LEAGUE_STANDINGS = {
  A: [
    { rank: 1, name: 'Mert Aksoy', played: 4, won: 4, lost: 0, points: 12 },
    { rank: 2, name: 'Elif Demir', played: 4, won: 3, lost: 1, points: 9 },
    { rank: 3, name: 'Deniz Korkmaz', played: 4, won: 2, lost: 2, points: 6 },
    { rank: 4, name: 'Ece Yıldırım', played: 4, won: 1, lost: 3, points: 3 },
    { rank: 5, name: 'Burak Şahin', played: 4, won: 0, lost: 4, points: 0 },
  ],
  B: [
    { rank: 1, name: 'Ahmet Yılmaz', played: 4, won: 3, lost: 1, points: 9 },
    { rank: 2, name: 'Zeynep Kaya', played: 4, won: 3, lost: 1, points: 9 },
    { rank: 3, name: 'Ali Öz', played: 4, won: 2, lost: 2, points: 6 },
    { rank: 4, name: 'Ayşe Tan', played: 4, won: 1, lost: 3, points: 3 },
    { rank: 5, name: 'Oğuz Arslan', played: 4, won: 1, lost: 3, points: 3 },
  ],
  C: [
    { rank: 1, name: 'Can Öztürk', played: 4, won: 4, lost: 0, points: 12 },
    { rank: 2, name: 'Selin Çelik', played: 4, won: 2, lost: 2, points: 6 },
    { rank: 3, name: 'Kaan Eren', played: 4, won: 2, lost: 2, points: 6 },
    { rank: 4, name: 'Defne Acar', played: 4, won: 1, lost: 3, points: 3 },
    { rank: 5, name: 'Emre Polat', played: 4, won: 1, lost: 3, points: 3 },
  ],
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const generateId = () => Math.random().toString(36).substr(2, 9);

const formatDate = (date) => {
  const options = { weekday: 'short', day: 'numeric', month: 'short' };
  return date.toLocaleDateString('tr-TR', options);
};

const getNext7Days = () => {
  const days = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    days.push(date);
  }
  return days;
};

// ============================================================================
// ICONS
// ============================================================================

const Icons = {
  Home: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9,22 9,12 15,12 15,22"/>
    </svg>
  ),
  Calendar: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  Match: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="8" cy="8" r="4"/>
      <circle cx="16" cy="16" r="4"/>
      <line x1="11" y1="5" x2="13" y2="5"/>
      <line x1="11" y1="19" x2="13" y2="19"/>
    </svg>
  ),
  Trophy: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
      <path d="M4 22h16"/>
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
    </svg>
  ),
  User: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Clock: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12,6 12,12 16,14"/>
    </svg>
  ),
  Check: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="20,6 9,17 4,12"/>
    </svg>
  ),
  ChevronRight: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="9,18 15,12 9,6"/>
    </svg>
  ),
  Bell: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  ),
  Settings: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
    </svg>
  ),
  Racket: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <ellipse cx="12" cy="9" rx="6" ry="7"/>
      <line x1="12" y1="16" x2="12" y2="22"/>
      <line x1="9" y1="6" x2="15" y2="6"/>
      <line x1="9" y1="9" x2="15" y2="9"/>
      <line x1="9" y1="12" x2="15" y2="12"/>
      <line x1="10" y1="3" x2="10" y2="15"/>
      <line x1="14" y1="3" x2="14" y2="15"/>
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12"/>
      <polyline points="12,19 5,12 12,5"/>
    </svg>
  ),
};

// ============================================================================
// STYLES
// ============================================================================

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

  :root {
    --gold-50: #fefce8;
    --gold-100: #fef9c3;
    --gold-200: #fef08a;
    --gold-300: #fde047;
    --gold-400: #facc15;
    --gold-500: #eab308;
    --gold-600: #ca8a04;
    
    --slate-50: #f8fafc;
    --slate-100: #f1f5f9;
    --slate-200: #e2e8f0;
    --slate-300: #cbd5e1;
    --slate-400: #94a3b8;
    --slate-500: #64748b;
    --slate-600: #475569;
    --slate-700: #334155;
    --slate-800: #1e293b;
    --slate-900: #0f172a;
    --slate-950: #020617;
    
    --green-500: #22c55e;
    --red-500: #ef4444;
    
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --radius-xl: 24px;
    
    --shadow-gold: 0 4px 14px rgba(234, 179, 8, 0.25);
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--slate-950);
    color: var(--slate-100);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
  }

  .app-container {
    max-width: 430px;
    margin: 0 auto;
    min-height: 100vh;
    background: linear-gradient(180deg, var(--slate-900) 0%, var(--slate-950) 100%);
    position: relative;
    overflow-x: hidden;
  }

  .login-screen {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    padding: 48px 24px 32px;
    background: linear-gradient(180deg, var(--slate-900) 0%, var(--slate-950) 50%);
    position: relative;
    overflow: hidden;
  }

  .login-screen::before {
    content: '';
    position: absolute;
    top: -100px;
    right: -100px;
    width: 300px;
    height: 300px;
    background: radial-gradient(circle, rgba(234, 179, 8, 0.15) 0%, transparent 70%);
    pointer-events: none;
  }

  .login-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 48px;
  }

  .login-logo-icon {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-600) 100%);
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--slate-900);
  }

  .login-logo-text {
    font-family: 'Space Mono', monospace;
    font-size: 24px;
    font-weight: 700;
    color: var(--slate-100);
    letter-spacing: -0.5px;
  }

  .login-logo-text span {
    color: var(--gold-400);
  }

  .login-title {
    font-size: 32px;
    font-weight: 700;
    color: var(--slate-100);
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .login-subtitle {
    font-size: 16px;
    color: var(--slate-400);
    margin-bottom: 48px;
    line-height: 1.5;
  }

  .input-group {
    margin-bottom: 20px;
  }

  .input-label {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: var(--slate-300);
    margin-bottom: 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .input-field {
    width: 100%;
    padding: 16px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    font-size: 16px;
    color: var(--slate-100);
    font-family: inherit;
    transition: all 0.2s ease;
  }

  .input-field:focus {
    outline: none;
    border-color: var(--gold-500);
    box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.15);
  }

  .input-field::placeholder {
    color: var(--slate-500);
  }

  .otp-container {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
  }

  .otp-input {
    flex: 1;
    height: 56px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    font-size: 24px;
    font-weight: 600;
    text-align: center;
    color: var(--slate-100);
    font-family: 'Space Mono', monospace;
    transition: all 0.2s ease;
  }

  .otp-input:focus {
    outline: none;
    border-color: var(--gold-500);
    box-shadow: 0 0 0 3px rgba(234, 179, 8, 0.15);
  }

  .btn {
    width: 100%;
    padding: 16px 24px;
    border: none;
    border-radius: var(--radius-md);
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .btn-primary {
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-500) 100%);
    color: var(--slate-900);
    box-shadow: var(--shadow-gold);
  }

  .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(234, 179, 8, 0.35);
  }

  .btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .btn-secondary {
    background: var(--slate-800);
    color: var(--slate-100);
    border: 1px solid var(--slate-700);
  }

  .btn-secondary:hover {
    background: var(--slate-700);
  }

  .btn-ghost {
    background: transparent;
    color: var(--gold-400);
    padding: 8px 16px;
  }

  .btn-ghost:hover {
    background: rgba(234, 179, 8, 0.1);
  }

  .login-footer {
    margin-top: auto;
    text-align: center;
    color: var(--slate-500);
    font-size: 14px;
  }

  .login-footer a {
    color: var(--gold-400);
    text-decoration: none;
  }

  .onboarding-screen {
    min-height: 100vh;
    padding: 24px;
    background: linear-gradient(180deg, var(--slate-900) 0%, var(--slate-950) 100%);
  }

  .onboarding-step {
    display: flex;
    gap: 8px;
    margin-bottom: 32px;
  }

  .step-dot {
    width: 32px;
    height: 4px;
    background: var(--slate-700);
    border-radius: 2px;
    transition: all 0.3s ease;
  }

  .step-dot.active {
    background: var(--gold-400);
    width: 48px;
  }

  .step-dot.completed {
    background: var(--gold-600);
  }

  .skill-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 32px;
  }

  .skill-option {
    padding: 20px;
    background: var(--slate-800);
    border: 2px solid var(--slate-700);
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .skill-option:hover {
    border-color: var(--slate-600);
  }

  .skill-option.selected {
    border-color: var(--gold-400);
    background: rgba(234, 179, 8, 0.05);
  }

  .skill-option-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--slate-100);
    margin-bottom: 4px;
  }

  .skill-option-desc {
    font-size: 14px;
    color: var(--slate-400);
  }

  .main-content {
    padding-bottom: 100px;
    min-height: 100vh;
  }

  .header {
    padding: 16px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: rgba(15, 23, 42, 0.8);
    backdrop-filter: blur(10px);
    position: sticky;
    top: 0;
    z-index: 100;
    border-bottom: 1px solid var(--slate-800);
  }

  .header-logo {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .header-logo-icon {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-600) 100%);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--slate-900);
  }

  .header-logo-text {
    font-family: 'Space Mono', monospace;
    font-size: 18px;
    font-weight: 700;
    color: var(--slate-100);
  }

  .header-btn {
    width: 40px;
    height: 40px;
    background: var(--slate-800);
    border: none;
    border-radius: var(--radius-sm);
    color: var(--slate-400);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
    position: relative;
  }

  .header-btn:hover {
    background: var(--slate-700);
    color: var(--slate-100);
  }

  .header-btn.has-notification::after {
    content: '';
    position: absolute;
    top: 8px;
    right: 8px;
    width: 8px;
    height: 8px;
    background: var(--gold-400);
    border-radius: 50%;
  }

  .back-header {
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    background: rgba(15, 23, 42, 0.8);
    backdrop-filter: blur(10px);
    position: sticky;
    top: 0;
    z-index: 100;
    border-bottom: 1px solid var(--slate-800);
  }

  .back-btn {
    width: 40px;
    height: 40px;
    background: var(--slate-800);
    border: none;
    border-radius: var(--radius-sm);
    color: var(--slate-300);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s ease;
  }

  .back-btn:hover {
    background: var(--slate-700);
    color: var(--slate-100);
  }

  .back-header-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--slate-100);
  }

  .tab-nav {
    position: fixed;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 100%;
    max-width: 430px;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(10px);
    border-top: 1px solid var(--slate-800);
    padding: 8px 16px 24px;
    display: flex;
    justify-content: space-around;
    z-index: 100;
  }

  .tab-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 12px;
    background: none;
    border: none;
    color: var(--slate-500);
    cursor: pointer;
    transition: all 0.2s ease;
    border-radius: var(--radius-sm);
  }

  .tab-item:hover {
    color: var(--slate-300);
  }

  .tab-item.active {
    color: var(--gold-400);
  }

  .tab-item span {
    font-size: 11px;
    font-weight: 500;
  }

  .home-content {
    padding: 20px;
  }

  .greeting {
    margin-bottom: 24px;
  }

  .greeting-text {
    font-size: 14px;
    color: var(--slate-400);
    margin-bottom: 4px;
  }

  .greeting-name {
    font-size: 24px;
    font-weight: 700;
    color: var(--slate-100);
  }

  .quick-actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 32px;
  }

  .quick-action {
    padding: 20px 16px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-lg);
    cursor: pointer;
    transition: all 0.2s ease;
    text-align: left;
  }

  .quick-action:hover {
    border-color: var(--slate-600);
    transform: translateY(-2px);
  }

  .quick-action-icon {
    width: 44px;
    height: 44px;
    background: rgba(234, 179, 8, 0.1);
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--gold-400);
    margin-bottom: 12px;
  }

  .quick-action-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--slate-100);
    margin-bottom: 4px;
  }

  .quick-action-desc {
    font-size: 13px;
    color: var(--slate-400);
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .section-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--slate-100);
  }

  .section-link {
    font-size: 14px;
    color: var(--gold-400);
    background: none;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    font-family: inherit;
  }

  .section-link:hover {
    color: var(--gold-300);
  }

  .upcoming-card {
    background: linear-gradient(135deg, var(--slate-800) 0%, var(--slate-900) 100%);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-lg);
    padding: 20px;
    margin-bottom: 24px;
  }

  .upcoming-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: rgba(234, 179, 8, 0.15);
    color: var(--gold-400);
    font-size: 12px;
    font-weight: 600;
    border-radius: 20px;
    margin-bottom: 12px;
  }

  .upcoming-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--slate-100);
    margin-bottom: 8px;
  }

  .upcoming-details {
    display: flex;
    gap: 16px;
    color: var(--slate-400);
    font-size: 14px;
    margin-bottom: 16px;
  }

  .upcoming-detail {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .upcoming-players {
    display: flex;
    align-items: center;
  }

  .player-avatar {
    width: 36px;
    height: 36px;
    background: linear-gradient(135deg, var(--slate-600) 0%, var(--slate-700) 100%);
    border-radius: 50%;
    border: 2px solid var(--slate-800);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 600;
    color: var(--slate-300);
    margin-left: -8px;
  }

  .player-avatar:first-child {
    margin-left: 0;
  }

  .player-avatar.gold {
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-600) 100%);
    color: var(--slate-900);
  }

  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: var(--slate-400);
  }

  .empty-state-icon {
    width: 64px;
    height: 64px;
    background: var(--slate-800);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    color: var(--slate-500);
  }

  .empty-state-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--slate-300);
    margin-bottom: 8px;
  }

  .empty-state-desc {
    font-size: 14px;
    margin-bottom: 20px;
  }

  .court-schedule {
    padding: 20px;
  }

  .date-selector {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 16px;
    margin-bottom: 24px;
    -webkit-overflow-scrolling: touch;
  }

  .date-selector::-webkit-scrollbar {
    display: none;
  }

  .date-item {
    flex-shrink: 0;
    padding: 12px 16px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
    min-width: 64px;
  }

  .date-item:hover {
    border-color: var(--slate-600);
  }

  .date-item.selected {
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-500) 100%);
    border-color: var(--gold-400);
  }

  .date-day {
    font-size: 12px;
    color: var(--slate-400);
    margin-bottom: 4px;
    text-transform: uppercase;
  }

  .date-item.selected .date-day {
    color: var(--slate-800);
  }

  .date-num {
    font-size: 18px;
    font-weight: 700;
    color: var(--slate-100);
  }

  .date-item.selected .date-num {
    color: var(--slate-900);
  }

  .court-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
  }

  .court-tab {
    flex: 1;
    padding: 12px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    font-size: 14px;
    font-weight: 500;
    color: var(--slate-400);
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;
  }

  .court-tab:hover {
    border-color: var(--slate-600);
    color: var(--slate-300);
  }

  .court-tab.active {
    background: var(--slate-700);
    border-color: var(--gold-500);
    color: var(--slate-100);
  }

  .time-slots {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .time-slot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    transition: all 0.2s ease;
  }

  .time-slot.available {
    cursor: pointer;
  }

  .time-slot.available:hover {
    border-color: var(--gold-500);
    background: rgba(234, 179, 8, 0.05);
  }

  .time-slot.booked {
    opacity: 0.6;
  }

  .time-slot-time {
    font-size: 16px;
    font-weight: 600;
    color: var(--slate-100);
    font-family: 'Space Mono', monospace;
  }

  .time-slot-status {
    font-size: 13px;
    padding: 4px 10px;
    border-radius: 20px;
  }

  .time-slot-status.available {
    background: rgba(34, 197, 94, 0.15);
    color: var(--green-500);
  }

  .time-slot-status.booked {
    background: rgba(239, 68, 68, 0.15);
    color: var(--red-500);
  }

  .time-slot-price {
    font-size: 14px;
    color: var(--slate-400);
  }

  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(4px);
    z-index: 200;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    animation: fadeIn 0.2s ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .modal-content {
    width: 100%;
    max-width: 430px;
    background: var(--slate-900);
    border-radius: var(--radius-xl) var(--radius-xl) 0 0;
    padding: 24px;
    animation: slideUp 0.3s ease;
  }

  @keyframes slideUp {
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
  }

  .modal-handle {
    width: 40px;
    height: 4px;
    background: var(--slate-700);
    border-radius: 2px;
    margin: 0 auto 20px;
  }

  .modal-title {
    font-size: 20px;
    font-weight: 700;
    color: var(--slate-100);
    margin-bottom: 20px;
  }

  .booking-summary {
    background: var(--slate-800);
    border-radius: var(--radius-lg);
    padding: 20px;
    margin-bottom: 24px;
  }

  .booking-row {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    border-bottom: 1px solid var(--slate-700);
  }

  .booking-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
    margin-top: 8px;
    padding-top: 16px;
    border-top: 1px solid var(--slate-600);
  }

  .booking-label {
    color: var(--slate-400);
    font-size: 14px;
  }

  .booking-value {
    color: var(--slate-100);
    font-weight: 500;
  }

  .booking-total {
    font-size: 18px;
    font-weight: 700;
    color: var(--gold-400);
  }

  .modal-actions {
    display: flex;
    gap: 12px;
  }

  .modal-actions .btn {
    flex: 1;
  }

  .find-match {
    padding: 20px;
  }

  .match-format-selector {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
  }

  .format-option {
    flex: 1;
    padding: 20px;
    background: var(--slate-800);
    border: 2px solid var(--slate-700);
    border-radius: var(--radius-lg);
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .format-option:hover {
    border-color: var(--slate-600);
  }

  .format-option.selected {
    border-color: var(--gold-400);
    background: rgba(234, 179, 8, 0.05);
  }

  .format-icon {
    font-size: 32px;
    margin-bottom: 8px;
  }

  .format-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--slate-100);
    margin-bottom: 4px;
  }

  .format-desc {
    font-size: 13px;
    color: var(--slate-400);
  }

  .time-window-selector {
    margin-bottom: 24px;
  }

  .time-options {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .time-option {
    padding: 10px 16px;
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    font-size: 14px;
    color: var(--slate-300);
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;
  }

  .time-option:hover {
    border-color: var(--slate-600);
  }

  .time-option.selected {
    background: var(--gold-500);
    border-color: var(--gold-500);
    color: var(--slate-900);
    font-weight: 500;
  }

  .match-proposal {
    padding: 20px;
  }

  .proposal-card {
    background: linear-gradient(135deg, var(--slate-800) 0%, var(--slate-900) 100%);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-xl);
    padding: 24px;
    text-align: center;
    margin-bottom: 24px;
  }

  .proposal-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    background: rgba(34, 197, 94, 0.15);
    color: var(--green-500);
    font-size: 12px;
    font-weight: 600;
    border-radius: 20px;
    margin-bottom: 20px;
  }

  .proposal-vs {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 20px;
    margin-bottom: 24px;
  }

  .proposal-player {
    text-align: center;
  }

  .proposal-avatar {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, var(--slate-600) 0%, var(--slate-700) 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    font-weight: 700;
    color: var(--slate-300);
    margin: 0 auto 8px;
  }

  .proposal-avatar.you {
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-600) 100%);
    color: var(--slate-900);
  }

  .proposal-name {
    font-size: 16px;
    font-weight: 600;
    color: var(--slate-100);
    margin-bottom: 4px;
  }

  .proposal-rating {
    font-size: 13px;
    color: var(--slate-400);
  }

  .proposal-vs-text {
    font-size: 20px;
    font-weight: 700;
    color: var(--slate-500);
  }

  .proposal-details {
    display: flex;
    justify-content: center;
    gap: 24px;
    padding: 16px;
    background: var(--slate-800);
    border-radius: var(--radius-md);
  }

  .proposal-detail {
    text-align: center;
  }

  .proposal-detail-label {
    font-size: 12px;
    color: var(--slate-400);
    margin-bottom: 4px;
    text-transform: uppercase;
  }

  .proposal-detail-value {
    font-size: 14px;
    font-weight: 600;
    color: var(--slate-100);
  }

  .profile-screen {
    padding: 20px;
  }

  .profile-header {
    text-align: center;
    padding: 32px 20px;
    background: linear-gradient(135deg, var(--slate-800) 0%, var(--slate-900) 100%);
    border-radius: var(--radius-xl);
    margin-bottom: 24px;
    position: relative;
    overflow: hidden;
  }

  .profile-header::before {
    content: '';
    position: absolute;
    top: -50px;
    right: -50px;
    width: 150px;
    height: 150px;
    background: radial-gradient(circle, rgba(234, 179, 8, 0.1) 0%, transparent 70%);
    pointer-events: none;
  }

  .profile-avatar {
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, var(--gold-400) 0%, var(--gold-600) 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    font-weight: 700;
    color: var(--slate-900);
    margin: 0 auto 16px;
    border: 3px solid var(--slate-700);
  }

  .profile-name {
    font-size: 24px;
    font-weight: 700;
    color: var(--slate-100);
    margin-bottom: 8px;
  }

  .profile-band {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 14px;
    background: rgba(234, 179, 8, 0.15);
    color: var(--gold-400);
    font-size: 14px;
    font-weight: 600;
    border-radius: 20px;
  }

  .profile-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 24px;
  }

  .stat-card {
    background: var(--slate-800);
    border-radius: var(--radius-lg);
    padding: 16px;
    text-align: center;
  }

  .stat-value {
    font-size: 24px;
    font-weight: 700;
    color: var(--slate-100);
    font-family: 'Space Mono', monospace;
    margin-bottom: 4px;
  }

  .stat-label {
    font-size: 12px;
    color: var(--slate-400);
    text-transform: uppercase;
  }

  .match-history {
    margin-bottom: 24px;
  }

  .match-history-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    background: var(--slate-800);
    border-radius: var(--radius-md);
    margin-bottom: 8px;
  }

  .match-history-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .match-result-badge {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
  }

  .match-result-badge.win {
    background: rgba(34, 197, 94, 0.15);
    color: var(--green-500);
  }

  .match-result-badge.loss {
    background: rgba(239, 68, 68, 0.15);
    color: var(--red-500);
  }

  .match-opponent {
    font-size: 15px;
    font-weight: 500;
    color: var(--slate-100);
    margin-bottom: 2px;
  }

  .match-date {
    font-size: 13px;
    color: var(--slate-400);
  }

  .match-score {
    font-family: 'Space Mono', monospace;
    font-size: 16px;
    font-weight: 600;
    color: var(--slate-300);
  }

  .league-screen {
    padding: 20px;
  }

  .league-header-card {
    background: linear-gradient(135deg, var(--gold-500) 0%, var(--gold-600) 100%);
    border-radius: var(--radius-xl);
    padding: 24px;
    margin-bottom: 24px;
    position: relative;
    overflow: hidden;
  }

  .league-header-card::before {
    content: '';
    position: absolute;
    top: -30px;
    right: -30px;
    width: 120px;
    height: 120px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 50%;
  }

  .league-week {
    font-size: 13px;
    color: var(--slate-800);
    opacity: 0.8;
    margin-bottom: 4px;
    text-transform: uppercase;
    font-weight: 600;
  }

  .league-title {
    font-size: 24px;
    font-weight: 700;
    color: var(--slate-900);
    margin-bottom: 8px;
  }

  .league-your-div {
    font-size: 14px;
    color: var(--slate-800);
  }

  .division-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
    background: var(--slate-800);
    padding: 4px;
    border-radius: var(--radius-md);
  }

  .division-tab {
    flex: 1;
    padding: 10px;
    background: transparent;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 14px;
    font-weight: 600;
    color: var(--slate-400);
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: inherit;
  }

  .division-tab:hover {
    color: var(--slate-300);
  }

  .division-tab.active {
    background: var(--slate-700);
    color: var(--gold-400);
  }

  .standings-table {
    background: var(--slate-800);
    border-radius: var(--radius-lg);
    overflow: hidden;
  }

  .standings-header {
    display: grid;
    grid-template-columns: 40px 1fr 50px 50px 50px 60px;
    padding: 12px 16px;
    background: var(--slate-700);
    font-size: 12px;
    font-weight: 600;
    color: var(--slate-400);
    text-transform: uppercase;
  }

  .standings-row {
    display: grid;
    grid-template-columns: 40px 1fr 50px 50px 50px 60px;
    padding: 14px 16px;
    border-bottom: 1px solid var(--slate-700);
    align-items: center;
  }

  .standings-row:last-child {
    border-bottom: none;
  }

  .standings-row.highlight {
    background: rgba(234, 179, 8, 0.05);
  }

  .standings-rank {
    font-weight: 700;
    color: var(--slate-300);
  }

  .standings-rank.top {
    color: var(--gold-400);
  }

  .standings-name {
    font-weight: 500;
    color: var(--slate-100);
  }

  .standings-cell {
    text-align: center;
    color: var(--slate-300);
    font-size: 14px;
  }

  .standings-points {
    text-align: center;
    font-weight: 700;
    color: var(--gold-400);
    font-family: 'Space Mono', monospace;
  }

  .toast {
    position: fixed;
    bottom: 100px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--slate-800);
    border: 1px solid var(--slate-700);
    border-radius: var(--radius-md);
    padding: 12px 20px;
    display: flex;
    align-items: center;
    gap: 10px;
    z-index: 300;
    animation: toastIn 0.3s ease;
  }

  @keyframes toastIn {
    from {
      opacity: 0;
      transform: translateX(-50%) translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
  }

  .toast-icon {
    color: var(--green-500);
  }

  .toast-message {
    color: var(--slate-100);
    font-size: 14px;
    font-weight: 500;
  }

  .loading-spinner {
    width: 24px;
    height: 24px;
    border: 2px solid var(--slate-700);
    border-top-color: var(--gold-400);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

// ============================================================================
// COMPONENTS
// ============================================================================

const StyleInjector = () => <style dangerouslySetInnerHTML={{ __html: styles }} />;

// Login Screen
const LoginScreen = ({ onLogin }) => {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);

  const handleSendOTP = () => {
    if (phone.length >= 10) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        setStep('otp');
      }, 1000);
    }
  };

  const handleOTPChange = (index, value) => {
    if (value.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value && index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }
  };

  const handleVerifyOTP = () => {
    const code = otp.join('');
    if (code.length === 6) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        onLogin();
      }, 1000);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-logo">
        <div className="login-logo-icon"><Icons.Racket /></div>
        <div className="login-logo-text">Altın <span>Raket</span></div>
      </div>

      {step === 'phone' ? (
        <>
          <h1 className="login-title">Paddle'a Hoş Geldin</h1>
          <p className="login-subtitle">Kort rezervasyonu yap, rakip bul ve haftalık liglerde yarış.</p>
          <div className="input-group">
            <label className="input-label">Telefon Numarası</label>
            <input
              type="tel"
              className="input-field"
              placeholder="+90 5XX XXX XX XX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <button className="btn btn-primary" onClick={handleSendOTP} disabled={phone.length < 10 || loading}>
            {loading ? <div className="loading-spinner" /> : 'Devam Et'}
          </button>
        </>
      ) : (
        <>
          <h1 className="login-title">Doğrulama Kodu</h1>
          <p className="login-subtitle">{phone} numarasına gönderilen 6 haneli kodu girin.</p>
          <div className="otp-container">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                className="otp-input"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOTPChange(index, e.target.value)}
              />
            ))}
          </div>
          <button className="btn btn-primary" onClick={handleVerifyOTP} disabled={otp.join('').length !== 6 || loading}>
            {loading ? <div className="loading-spinner" /> : 'Doğrula'}
          </button>
          <button className="btn btn-ghost" onClick={() => setStep('phone')}>Numarayı Değiştir</button>
        </>
      )}
      <div className="login-footer">Devam ederek <a href="#">Kullanım Koşulları</a>'nı kabul etmiş olursunuz.</div>
    </div>
  );
};

// Onboarding Screen
const OnboardingScreen = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [skillLevel, setSkillLevel] = useState('');

  const handleNext = () => {
    if (step === 1 && name) setStep(2);
    else if (step === 2 && skillLevel) onComplete({ name, skillLevel });
  };

  return (
    <div className="onboarding-screen">
      <div className="onboarding-step">
        <div className={`step-dot ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`} />
        <div className={`step-dot ${step >= 2 ? 'active' : ''}`} />
      </div>

      {step === 1 ? (
        <>
          <h1 className="login-title">Kendini Tanıt</h1>
          <p className="login-subtitle">Diğer oyuncuların seni bulabilmesi için bir isim belirle.</p>
          <div className="input-group">
            <label className="input-label">Görünen İsim</label>
            <input type="text" className="input-field" placeholder="Adın Soyadın" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleNext} disabled={!name}>Devam Et</button>
        </>
      ) : (
        <>
          <h1 className="login-title">Seviyeni Seç</h1>
          <p className="login-subtitle">Sana uygun rakipler bulabilmemiz için seviyeni belirle.</p>
          <div className="skill-options">
            {[
              { level: 'Beginner', title: 'Başlangıç', desc: "Padel'e yeni başladım" },
              { level: 'Intermediate', title: 'Orta', desc: 'Temel tekniklere hakimim' },
              { level: 'Advanced', title: 'İleri', desc: 'Turnuva deneyimim var' },
            ].map((option) => (
              <div key={option.level} className={`skill-option ${skillLevel === option.level ? 'selected' : ''}`} onClick={() => setSkillLevel(option.level)}>
                <div className="skill-option-title">{option.title}</div>
                <div className="skill-option-desc">{option.desc}</div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" onClick={handleNext} disabled={!skillLevel}>Başla</button>
        </>
      )}
    </div>
  );
};

// Header
const Header = () => (
  <div className="header">
    <div className="header-logo">
      <div className="header-logo-icon"><Icons.Racket /></div>
      <div className="header-logo-text">Altın Raket</div>
    </div>
    <button className="header-btn has-notification"><Icons.Bell /></button>
  </div>
);

// Back Header
const BackHeader = ({ title, onBack }) => (
  <div className="back-header">
    <button className="back-btn" onClick={onBack}><Icons.ArrowLeft /></button>
    <div className="back-header-title">{title}</div>
  </div>
);

// Tab Navigation
const TabNav = ({ activeTab, onTabChange }) => (
  <div className="tab-nav">
    {[
      { id: 'home', icon: <Icons.Home />, label: 'Ana Sayfa' },
      { id: 'courts', icon: <Icons.Calendar />, label: 'Kortlar' },
      { id: 'match', icon: <Icons.Match />, label: 'Maç Bul' },
      { id: 'league', icon: <Icons.Trophy />, label: 'Lig' },
      { id: 'profile', icon: <Icons.User />, label: 'Profil' },
    ].map((tab) => (
      <button key={tab.id} className={`tab-item ${activeTab === tab.id ? 'active' : ''}`} onClick={() => onTabChange(tab.id)}>
        {tab.icon}
        <span>{tab.label}</span>
      </button>
    ))}
  </div>
);

// Home Screen
const HomeScreen = ({ user, onNavigate }) => {
  const today = new Date();

  return (
    <div className="home-content">
      <div className="greeting">
        <div className="greeting-text">{formatDate(today)}</div>
        <div className="greeting-name">Merhaba, {user.name.split(' ')[0]}!</div>
      </div>

      <div className="quick-actions">
        <div className="quick-action" onClick={() => onNavigate('courts')}>
          <div className="quick-action-icon"><Icons.Calendar /></div>
          <div className="quick-action-title">Kort Rezerve</div>
          <div className="quick-action-desc">Bugün için 8 slot açık</div>
        </div>
        <div className="quick-action" onClick={() => onNavigate('match')}>
          <div className="quick-action-icon"><Icons.Match /></div>
          <div className="quick-action-title">Maç Bul</div>
          <div className="quick-action-desc">12 oyuncu hazır</div>
        </div>
      </div>

      <div className="section-header">
        <h2 className="section-title">Yaklaşan Maç</h2>
      </div>

      <div className="upcoming-card">
        <div className="upcoming-badge"><Icons.Trophy /> Lig Maçı</div>
        <div className="upcoming-title">vs Zeynep Kaya</div>
        <div className="upcoming-details">
          <div className="upcoming-detail"><Icons.Clock /> 18:00</div>
          <div className="upcoming-detail">Court 1</div>
        </div>
        <div className="upcoming-players">
          <div className="player-avatar gold">{user.name[0]}</div>
          <div className="player-avatar">Z</div>
        </div>
      </div>

      <div className="section-header">
        <h2 className="section-title">Haftalık Lig</h2>
        <button className="section-link" onClick={() => onNavigate('league')}>Tümünü Gör <Icons.ChevronRight /></button>
      </div>

      <div className="upcoming-card">
        <div className="upcoming-badge"><Icons.Trophy /> B Division</div>
        <div className="upcoming-title">Hafta 12</div>
        <div className="upcoming-details">
          <div className="upcoming-detail">Sıralaman: 1. / 5</div>
          <div className="upcoming-detail">9 Puan</div>
        </div>
      </div>
    </div>
  );
};

// Court Schedule Screen
const CourtScheduleScreen = ({ onBook }) => {
  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedCourt, setSelectedCourt] = useState('court-1');
  const [showModal, setShowModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const days = getNext7Days();
  const bookedSlots = ['09:00', '10:00', '14:00', '18:00', '19:00'];

  const handleSlotClick = (time) => {
    if (!bookedSlots.includes(time)) {
      setSelectedSlot({
        court: COURTS.find((c) => c.id === selectedCourt),
        date: days[selectedDate],
        time,
        price: 350,
      });
      setShowModal(true);
    }
  };

  return (
    <>
      <div className="court-schedule">
        <div className="date-selector">
          {days.map((date, index) => (
            <div key={index} className={`date-item ${selectedDate === index ? 'selected' : ''}`} onClick={() => setSelectedDate(index)}>
              <div className="date-day">{date.toLocaleDateString('tr-TR', { weekday: 'short' })}</div>
              <div className="date-num">{date.getDate()}</div>
            </div>
          ))}
        </div>

        <div className="court-tabs">
          {COURTS.map((court) => (
            <button key={court.id} className={`court-tab ${selectedCourt === court.id ? 'active' : ''}`} onClick={() => setSelectedCourt(court.id)}>
              {court.name}
            </button>
          ))}
        </div>

        <div className="time-slots">
          {TIME_SLOTS.map((time) => {
            const isBooked = bookedSlots.includes(time);
            return (
              <div key={time} className={`time-slot ${isBooked ? 'booked' : 'available'}`} onClick={() => handleSlotClick(time)}>
                <div className="time-slot-time">{time}</div>
                <div className="time-slot-price">₺350</div>
                <div className={`time-slot-status ${isBooked ? 'booked' : 'available'}`}>{isBooked ? 'Dolu' : 'Müsait'}</div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && selectedSlot && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <h2 className="modal-title">Rezervasyon Onayla</h2>
            <div className="booking-summary">
              <div className="booking-row"><span className="booking-label">Kort</span><span className="booking-value">{selectedSlot.court.name}</span></div>
              <div className="booking-row"><span className="booking-label">Tarih</span><span className="booking-value">{formatDate(selectedSlot.date)}</span></div>
              <div className="booking-row"><span className="booking-label">Saat</span><span className="booking-value">{selectedSlot.time}</span></div>
              <div className="booking-row"><span className="booking-label">Süre</span><span className="booking-value">60 dakika</span></div>
              <div className="booking-row"><span className="booking-label">Toplam</span><span className="booking-value booking-total">₺{selectedSlot.price}</span></div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>İptal</button>
              <button className="btn btn-primary" onClick={() => { onBook(selectedSlot); setShowModal(false); }}>Onayla ve Öde</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Find Match Screen
const FindMatchScreen = ({ user, onMatchProposal }) => {
  const [format, setFormat] = useState('1v1');
  const [selectedTimes, setSelectedTimes] = useState([]);
  const [searching, setSearching] = useState(false);

  const timeOptions = ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00', '18:00-20:00', '20:00-22:00'];

  const toggleTime = (time) => setSelectedTimes((prev) => prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time]);

  const handleFindMatch = () => {
    setSearching(true);
    setTimeout(() => {
      setSearching(false);
      const opponent = MOCK_USERS.find((u) => u.id !== user.id && Math.abs(u.rating - user.rating) < 150);
      onMatchProposal({ opponent, time: selectedTimes[0], court: COURTS[0], date: new Date() });
    }, 2000);
  };

  return (
    <div className="find-match">
      <div className="section-header"><h2 className="section-title">Maç Formatı</h2></div>
      <div className="match-format-selector">
        <div className={`format-option ${format === '1v1' ? 'selected' : ''}`} onClick={() => setFormat('1v1')}>
          <div className="format-icon">👤</div>
          <div className="format-title">1v1</div>
          <div className="format-desc">Tek kişilik maç</div>
        </div>
        <div className={`format-option ${format === '2v2' ? 'selected' : ''}`} onClick={() => setFormat('2v2')}>
          <div className="format-icon">👥</div>
          <div className="format-title">2v2</div>
          <div className="format-desc">Çift kişilik maç</div>
        </div>
      </div>

      <div className="time-window-selector">
        <div className="section-header"><h2 className="section-title">Uygun Zamanlar</h2></div>
        <div className="time-options">
          {timeOptions.map((time) => (
            <button key={time} className={`time-option ${selectedTimes.includes(time) ? 'selected' : ''}`} onClick={() => toggleTime(time)}>{time}</button>
          ))}
        </div>
      </div>

      <button className="btn btn-primary" disabled={selectedTimes.length === 0 || searching} onClick={handleFindMatch}>
        {searching ? <><div className="loading-spinner" /> Rakip Aranıyor...</> : 'Maç Bul'}
      </button>
    </div>
  );
};

// Match Proposal Screen
const MatchProposalScreen = ({ user, proposal, onAccept, onDecline }) => {
  if (!proposal) return null;

  return (
    <div className="match-proposal">
      <div className="proposal-card">
        <div className="proposal-badge"><Icons.Check /> Uygun Rakip Bulundu</div>
        <div className="proposal-vs">
          <div className="proposal-player">
            <div className="proposal-avatar you">{user.name[0]}</div>
            <div className="proposal-name">{user.name}</div>
            <div className="proposal-rating">Rating: {user.rating}</div>
          </div>
          <div className="proposal-vs-text">VS</div>
          <div className="proposal-player">
            <div className="proposal-avatar">{proposal.opponent.name[0]}</div>
            <div className="proposal-name">{proposal.opponent.name}</div>
            <div className="proposal-rating">Rating: {proposal.opponent.rating}</div>
          </div>
        </div>
        <div className="proposal-details">
          <div className="proposal-detail"><div className="proposal-detail-label">Tarih</div><div className="proposal-detail-value">{formatDate(proposal.date)}</div></div>
          <div className="proposal-detail"><div className="proposal-detail-label">Saat</div><div className="proposal-detail-value">{proposal.time}</div></div>
          <div className="proposal-detail"><div className="proposal-detail-label">Kort</div><div className="proposal-detail-value">{proposal.court.name}</div></div>
        </div>
      </div>
      <div className="modal-actions">
        <button className="btn btn-secondary" onClick={onDecline}>Reddet</button>
        <button className="btn btn-primary" onClick={onAccept}>Kabul Et</button>
      </div>
    </div>
  );
};

// League Screen
const LeagueScreen = ({ user }) => {
  const [selectedDivision, setSelectedDivision] = useState('B');

  return (
    <div className="league-screen">
      <div className="league-header-card">
        <div className="league-week">Hafta 12</div>
        <div className="league-title">Haftalık Lig</div>
        <div className="league-your-div">Senin Divisionın: B Division</div>
      </div>

      <div className="division-tabs">
        {['A', 'B', 'C'].map((div) => (
          <button key={div} className={`division-tab ${selectedDivision === div ? 'active' : ''}`} onClick={() => setSelectedDivision(div)}>Division {div}</button>
        ))}
      </div>

      <div className="standings-table">
        <div className="standings-header">
          <div>#</div><div>Oyuncu</div><div>O</div><div>G</div><div>M</div><div>P</div>
        </div>
        {LEAGUE_STANDINGS[selectedDivision].map((player) => (
          <div key={player.rank} className={`standings-row ${player.name === user.name ? 'highlight' : ''}`}>
            <div className={`standings-rank ${player.rank <= 2 ? 'top' : ''}`}>{player.rank}</div>
            <div className="standings-name">{player.name}</div>
            <div className="standings-cell">{player.played}</div>
            <div className="standings-cell">{player.won}</div>
            <div className="standings-cell">{player.lost}</div>
            <div className="standings-points">{player.points}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Profile Screen
const ProfileScreen = ({ user }) => {
  const matchHistory = [
    { opponent: 'Zeynep Kaya', result: 'win', score: '6-4, 6-3', date: '12 Ara' },
    { opponent: 'Can Öztürk', result: 'win', score: '6-2, 6-4', date: '10 Ara' },
    { opponent: 'Elif Demir', result: 'loss', score: '4-6, 3-6', date: '8 Ara' },
    { opponent: 'Mert Aksoy', result: 'loss', score: '2-6, 4-6', date: '5 Ara' },
    { opponent: 'Ali Öz', result: 'win', score: '6-3, 6-4', date: '3 Ara' },
  ];

  return (
    <div className="profile-screen">
      <div className="profile-header">
        <div className="profile-avatar">{user.name[0]}</div>
        <div className="profile-name">{user.name}</div>
        <div className="profile-band"><Icons.Trophy /> Division {user.skillBand}</div>
      </div>

      <div className="profile-stats">
        <div className="stat-card"><div className="stat-value">{user.rating}</div><div className="stat-label">Rating</div></div>
        <div className="stat-card"><div className="stat-value">{user.matchesPlayed}</div><div className="stat-label">Maç</div></div>
        <div className="stat-card"><div className="stat-value">68%</div><div className="stat-label">Kazanma</div></div>
      </div>

      <div className="match-history">
        <div className="section-header"><h2 className="section-title">Son Maçlar</h2></div>
        {matchHistory.map((match, index) => (
          <div key={index} className="match-history-item">
            <div className="match-history-left">
              <div className={`match-result-badge ${match.result}`}>{match.result === 'win' ? 'W' : 'L'}</div>
              <div><div className="match-opponent">vs {match.opponent}</div><div className="match-date">{match.date}</div></div>
            </div>
            <div className="match-score">{match.score}</div>
          </div>
        ))}
      </div>

      <button className="btn btn-secondary"><Icons.Settings /> Ayarlar</button>
    </div>
  );
};

// Toast
const Toast = ({ message, onClose }) => {
  useEffect(() => { const timer = setTimeout(onClose, 3000); return () => clearTimeout(timer); }, [onClose]);
  return <div className="toast"><div className="toast-icon"><Icons.Check /></div><div className="toast-message">{message}</div></div>;
};

// ============================================================================
// MAIN APP
// ============================================================================

export default function AltinRaketApp() {
  const [authState, setAuthState] = useState('authenticated');
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState({
    id: 'demo-user-001',
    name: 'Ahmet Yılmaz',
    skillLevel: 'Intermediate',
    skillBand: 'B',
    rating: 1450,
    matchesPlayed: 24,
  });
  const [matchProposal, setMatchProposal] = useState(null);
  const [toast, setToast] = useState(null);
  const [subScreen, setSubScreen] = useState(null);

  const handleLogin = () => setAuthState('onboarding');

  const handleOnboardingComplete = (data) => {
    setUser({
      id: generateId(),
      name: data.name,
      skillLevel: data.skillLevel,
      skillBand: SKILL_BANDS[data.skillLevel],
      rating: data.skillLevel === 'Beginner' ? 1200 : data.skillLevel === 'Intermediate' ? 1400 : 1600,
      matchesPlayed: 0,
    });
    setAuthState('authenticated');
  };

  const handleNavigate = (tab) => { setActiveTab(tab); setSubScreen(null); setMatchProposal(null); };
  const handleBooking = (slot) => setToast(`${slot.court.name} ${slot.time} için rezervasyon alındı!`);
  const handleMatchProposal = (proposal) => { setMatchProposal(proposal); setSubScreen('proposal'); };
  const handleAcceptMatch = () => { setToast('Maç kabul edildi! Kort otomatik olarak ayarlandı.'); setMatchProposal(null); setSubScreen(null); setActiveTab('home'); };
  const handleDeclineMatch = () => { setMatchProposal(null); setSubScreen(null); };

  if (authState === 'login') return <><StyleInjector /><div className="app-container"><LoginScreen onLogin={handleLogin} /></div></>;
  if (authState === 'onboarding') return <><StyleInjector /><div className="app-container"><OnboardingScreen onComplete={handleOnboardingComplete} /></div></>;

  const renderContent = () => {
    if (subScreen === 'proposal' && matchProposal) {
      return <><BackHeader title="Maç Teklifi" onBack={() => setSubScreen(null)} /><MatchProposalScreen user={user} proposal={matchProposal} onAccept={handleAcceptMatch} onDecline={handleDeclineMatch} /></>;
    }
    switch (activeTab) {
      case 'home': return <><Header /><HomeScreen user={user} onNavigate={handleNavigate} /></>;
      case 'courts': return <><BackHeader title="Kort Rezervasyon" onBack={() => setActiveTab('home')} /><CourtScheduleScreen onBook={handleBooking} /></>;
      case 'match': return <><BackHeader title="Maç Bul" onBack={() => setActiveTab('home')} /><FindMatchScreen user={user} onMatchProposal={handleMatchProposal} /></>;
      case 'league': return <><BackHeader title="Haftalık Lig" onBack={() => setActiveTab('home')} /><LeagueScreen user={user} /></>;
      case 'profile': return <><BackHeader title="Profil" onBack={() => setActiveTab('home')} /><ProfileScreen user={user} /></>;
      default: return null;
    }
  };

  return (
    <>
      <StyleInjector />
      <div className="app-container">
        <div className="main-content">{renderContent()}</div>
        <TabNav activeTab={activeTab} onTabChange={handleNavigate} />
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </div>
    </>
  );
}
