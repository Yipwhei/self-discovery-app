// data/markers.ts
import type { MarkerCode, MarkerMeta } from '../types';

export const markers: Record<MarkerCode, MarkerMeta> = {
    action: { code: 'action', label: '行動型', dimension: 'pressure', icon: '⚡', color: '#e74c3c' },
    observe: { code: 'observe', label: '靜觀型', dimension: 'pressure', icon: '🌊', color: '#3498db' },
    analyze: { code: 'analyze', label: '分析型', dimension: 'pressure', icon: '🔍', color: '#9b59b6' },
    direct: { code: 'direct', label: '直球型', dimension: 'interpersonal', icon: '🎯', color: '#e67e22' },
    space: { code: 'space', label: '留白型', dimension: 'interpersonal', icon: '⏳', color: '#1abc9c' },
    introspect: { code: 'introspect', label: '內省型', dimension: 'interpersonal', icon: '🪞', color: '#8e44ad' },
    confront: { code: 'confront', label: '直面型', dimension: 'conflict', icon: '🛡️', color: '#c0392b' },
    bear: { code: 'bear', label: '承擔型', dimension: 'conflict', icon: '🧱', color: '#7f8c8d' },
    seekHelp: { code: 'seekHelp', label: '求助型', dimension: 'conflict', icon: '🤝', color: '#2980b9' },
    adapt: { code: 'adapt', label: '變通型', dimension: 'loss', icon: '🔄', color: '#27ae60' },
    accept: { code: 'accept', label: '接受型', dimension: 'loss', icon: '🍃', color: '#16a085' },
    suppress: { code: 'suppress', label: '壓抑型', dimension: 'loss', icon: '🫥', color: '#95a5a6' },
    persist: { code: 'persist', label: '堅持型', dimension: 'selfCare', icon: '🔥', color: '#d35400' },
    regulate: { code: 'regulate', label: '調節型', dimension: 'selfCare', icon: '🌙', color: '#34495e' },
    avoid: { code: 'avoid', label: '逃避型', dimension: 'selfCare', icon: '📱', color: '#bdc3c7' },

    // 新增：白紙劇情需要的同理、信任、力量
    empathy: { code: 'empathy', label: '同理型', dimension: 'interpersonal', icon: '💗', color: '#db2777' },
    trust: { code: 'trust', label: '信任型', dimension: 'conflict', icon: '🫱', color: '#0d9488' },
    strength: { code: 'strength', label: '力量型', dimension: 'conflict', icon: '💪', color: '#dc2626' },
};