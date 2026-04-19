import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useContent } from '../context/ContentContext';
import { X, Save, RotateCcw, Trash2, Lock, Check, Plus } from 'lucide-react';
import { Button } from './Button';
import { api } from '../services/api';
import { EVENTS_COPY } from '../constants';
import { AboutContent, ContentState, PartnerItem, TeamMember, ValueItem } from '../types';
import { useDragReorder } from '../hooks/useDragReorder';
import { ImageUploader, IconPicker, Input, TextArea } from './admin/AdminPanelFields';
import { SERVICE_CTA_OPTIONS, normalizeServiceCtaTarget } from '../utils/serviceCta';
import { HeroTab } from './admin/tabs/HeroTab';
import { ServicesTab } from './admin/tabs/ServicesTab';
import { WorkTab } from './admin/tabs/WorkTab';
import { MusicTab } from './admin/tabs/MusicTab';
import { AboutTab } from './admin/tabs/AboutTab';
import { ContactTab } from './admin/tabs/ContactTab';

const EVENT_CATEGORIES = ['Corporate Event', 'Cultural Event', 'Installation', 'Awards Ceremony'];
const RELEASE_FORMATS = ['Single', 'EP', 'Album', 'Compilation'];
const SESSION_FORMATS = ['DJ Set', 'Live Performance', 'Hybrid Set', 'Radio Stream', 'Guest Mix'];
const MAX_EVENT_SPOTLIGHT = 4;
const MAX_MUSIC_SPOTLIGHT = 2;
const MAX_SERVICES_PER_TYPE = 3;

type SpotlightGroup = 'events' | 'recordings' | 'sessions';

const getMusicFormatOptions = (type: 'release' | 'mix') =>
  type === 'mix' ? SESSION_FORMATS : RELEASE_FORMATS;

const getSafeMusicFormat = (type: 'release' | 'mix', value: string) => {
  const options = getMusicFormatOptions(type);
  return options.includes(value) ? value : options[0];
};

const normalizeServicePackages = (packages: any[] = []) =>
  (Array.isArray(packages) ? packages : []).map((pkg, index) => {
    const rawBullets = pkg?.bullets;
    const bullets = Array.isArray(rawBullets)
      ? rawBullets.filter((bullet: unknown) => typeof bullet === 'string')
      : typeof rawBullets === 'string'
        ? rawBullets.split('\n').map((line: string) => line.trim()).filter(Boolean)
        : [];

    return {
      id: typeof pkg?.id === 'string' && pkg.id ? pkg.id : `${Date.now()}-${index}`,
      name: pkg?.name ?? '',
      description: pkg?.description ?? '',
      bullets,
      image: pkg?.image ?? '',
      duration: pkg?.duration ?? '',
      price: pkg?.price ?? '',
      ctaLabel: pkg?.ctaLabel ?? '',
      ctaUrl: normalizeServiceCtaTarget(pkg?.ctaUrl),
      notes: pkg?.notes ?? ''
    };
  });

const normalizeService = (service: any, index: number) => ({
  ...service,
  iconName: service.iconName || 'Settings',
  type: service.type || (index < 3 ? 'events' : 'music'),
  packages: normalizeServicePackages(service.packages)
});

const cloneService = (service: any) => ({
  ...service,
  packages: (service.packages || []).map((pkg: any) => ({
    ...pkg,
    bullets: Array.isArray(pkg?.bullets) ? [...pkg.bullets] : [],
    image: pkg?.image ?? ''
  }))
});

const reorderList = <T,>(
  list: T[],
  fromIndex: number,
  toIndex: number,
  position: 'above' | 'below'
) => {
  if (fromIndex < 0 || toIndex < 0) return list;
  let insertIndex = position === 'below' ? toIndex + 1 : toIndex;
  if (fromIndex < insertIndex) {
    insertIndex -= 1;
  }
  insertIndex = Math.max(0, Math.min(insertIndex, list.length - 1));
  const reordered = [...list];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(insertIndex, 0, moved);
  return reordered;
};

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const { content, updateContent, resetContent } = useContent();
  const [activeTab, setActiveTab] = useState<'hero' | 'services' | 'work' | 'culture' | 'about' | 'contact'>('hero');
  const [localContent, setLocalContent] = useState(content);
  
  // CMS State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [musicOrderDirty, setMusicOrderDirty] = useState(false);
  const [musicFilter, setMusicFilter] = useState<'recordings' | 'sessions'>('recordings');
  const [workSpotlightError, setWorkSpotlightError] = useState<string | null>(null);
  const [musicSpotlightError, setMusicSpotlightError] = useState<string | null>(null);
  const originalMusicRef = useRef(content.music);
  const originalWorkRef = useRef(content.work);
  const originalEventCategoriesRef = useRef<string[]>(content.eventCategories || []);
  const originalEventsRef = useRef(content.events);
  const originalCulturalRef = useRef(content.cultural);
  const originalHeroRef = useRef(content.hero);
  const originalServicesRef = useRef(content.services);
  const originalContactRef = useRef(content.contact);
  const originalAboutProfileRef = useRef(content.about.profile);
  const originalAboutStoryRef = useRef(content.about.story);
  const originalAboutValuesRef = useRef(content.about.values);
  const originalAboutTeamRef = useRef(content.about.team);
  const originalAboutPartnersRef = useRef(content.about.partners);
  const [workOrderDirty, setWorkOrderDirty] = useState(false);
  const [expandedWorkIds, setExpandedWorkIds] = useState<Record<string, boolean>>({});
  const [expandedMusicIds, setExpandedMusicIds] = useState<Record<string, boolean>>({});
  const [expandedServiceIds, setExpandedServiceIds] = useState<Record<string, boolean>>({});
  const [expandedValueIds, setExpandedValueIds] = useState<Record<string, boolean>>({});
  const [expandedTeamIds, setExpandedTeamIds] = useState<Record<string, boolean>>({});
  const [expandedPartnerIds, setExpandedPartnerIds] = useState<Record<string, boolean>>({});
  const [isWorkImageUploading, setIsWorkImageUploading] = useState(false);
  const [isMusicImageUploading, setIsMusicImageUploading] = useState(false);
  const [valuesOrderDirty, setValuesOrderDirty] = useState(false);
  const [teamOrderDirty, setTeamOrderDirty] = useState(false);
  const [partnersOrderDirty, setPartnersOrderDirty] = useState(false);
  const [eventCategories, setEventCategories] = useState<string[]>(() => {
    if (content.eventCategories?.length) {
      return content.eventCategories;
    }
    const fromItems = content.work.map((item) => item.category).filter(Boolean);
    return fromItems.length ? Array.from(new Set(fromItems)) : EVENT_CATEGORIES;
  });
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState<string | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState('');
  const [addModalSection, setAddModalSection] = useState<'work' | 'music' | null>(null);
  const [addModalError, setAddModalError] = useState<string | null>(null);
  const [newWorkDraft, setNewWorkDraft] = useState({
    title: '',
    category: EVENT_CATEGORIES[0],
    description: '',
    image: ''
  });
  const [newMusicDraft, setNewMusicDraft] = useState({
    title: '',
    artist: '',
    catalogNumber: '',
    format: RELEASE_FORMATS[0],
    type: 'release' as 'release' | 'mix',
    image: '',
    provider: 'soundcloud' as 'soundcloud' | 'bandcamp',
    externalUrl: '',
    embedUrl: ''
  });
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceModalError, setServiceModalError] = useState<string | null>(null);
  const [activeServicePackagesIndex, setActiveServicePackagesIndex] = useState<number | null>(null);
  const [newServiceDraft, setNewServiceDraft] = useState({
    title: '',
    description: '',
    iconName: 'Settings',
    type: 'events' as 'events' | 'music',
    packages: []
  });

  // Sync local state when open
  useEffect(() => {
    const fromContent = content.eventCategories || [];
    const fromItems = content.work.map((item) => item.category).filter(Boolean);
    const nextCategories = fromContent.length
      ? fromContent
      : fromItems.length
        ? Array.from(new Set(fromItems))
        : EVENT_CATEGORIES;

    const normalizedWork = content.work.map((item) => ({ ...item }));
    const normalizedMusic = content.music.map((item) => {
      const safeFormat = getSafeMusicFormat(item.type || 'release', item.format || '');
      return { ...item, format: safeFormat };
    });
    const normalizedServices = content.services.map((service, index) =>
      normalizeService(service, index)
    );
    const normalizedAbout = {
      ...content.about,
      profile: { ...content.about.profile },
      story: { ...content.about.story },
      values: content.about.values.map((value, index) => ({
        ...value,
        iconName: value.iconName || 'Zap',
        num: value.num || String(index + 1).padStart(2, '0')
      })),
      team: content.about.team.map((member) => ({ ...member })),
      partners: content.about.partners.map((partner) => ({ ...partner })),
    };

    const nextContent = {
      ...content,
      work: normalizedWork,
      music: normalizedMusic,
      services: normalizedServices,
      about: normalizedAbout,
      eventCategories: nextCategories,
      events: content.events ?? EVENTS_COPY
    };

    setLocalContent(nextContent);
    originalMusicRef.current = normalizedMusic.map((item) => ({ ...item }));
    originalWorkRef.current = normalizedWork.map((item) => ({ ...item }));
    originalEventCategoriesRef.current = nextCategories;
    originalEventsRef.current = { ...nextContent.events };
    originalCulturalRef.current = { ...nextContent.cultural };
    originalHeroRef.current = { ...nextContent.hero };
    originalServicesRef.current = normalizedServices.map((service) => cloneService(service));
    originalContactRef.current = { ...nextContent.contact };
    originalAboutProfileRef.current = { ...normalizedAbout.profile };
    originalAboutStoryRef.current = { ...normalizedAbout.story };
    originalAboutValuesRef.current = normalizedAbout.values.map((value) => ({ ...value }));
    originalAboutTeamRef.current = normalizedAbout.team.map((member) => ({ ...member }));
    originalAboutPartnersRef.current = normalizedAbout.partners.map((partner) => ({ ...partner }));
    setMusicOrderDirty(false);
    setWorkOrderDirty(false);
    setValuesOrderDirty(false);
    setTeamOrderDirty(false);
    setPartnersOrderDirty(false);
    setWorkSpotlightError(null);
    setMusicSpotlightError(null);
    setEventCategories(nextCategories);
    setExpandedServiceIds({});
    setExpandedValueIds({});
    setExpandedTeamIds({});
    setExpandedPartnerIds({});
    setIsServiceModalOpen(false);
    setServiceModalError(null);
    setActiveServicePackagesIndex(null);
  }, [isOpen, content]);

  useEffect(() => {
    if (!eventCategories.includes(newWorkDraft.category)) {
      setNewWorkDraft((prev) => ({
        ...prev,
        category: eventCategories[0] || ''
      }));
    }
  }, [eventCategories, newWorkDraft.category]);

  // Check if already authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        await api.getCurrentUser();
        setIsAuthenticated(true);
      } catch {
        // Not authenticated, stay on login screen
        setIsAuthenticated(false);
      }
    };
    
    if (isOpen) {
      checkAuth();
    }
  }, [isOpen]);

  // Reset auth error on input
  useEffect(() => {
    if (authError) setAuthError(null);
  }, [email, password]);

  const filteredMusic = useMemo(() => {
    const matchType = musicFilter === 'recordings' ? 'release' : 'mix';
    return localContent.music.filter((item) => item.type === matchType);
  }, [localContent.music, musicFilter]);

  const serviceTypeCounts = useMemo(() => {
    return localContent.services.reduce(
      (acc, service) => {
        const type = service.type === 'music' ? 'music' : 'events';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
      },
      { events: 0, music: 0 } as Record<'events' | 'music', number>
    );
  }, [localContent.services]);

  const servicesByType = useMemo(() => ({
    events: localContent.services.filter((service) => service.type !== 'music'),
    music: localContent.services.filter((service) => service.type === 'music')
  }), [localContent.services]);

  const isServiceLimitReached =
    serviceTypeCounts.events >= MAX_SERVICES_PER_TYPE &&
    serviceTypeCounts.music >= MAX_SERVICES_PER_TYPE;

  const activeServiceForPackages =
    activeServicePackagesIndex !== null
      ? localContent.services[activeServicePackagesIndex] || null
      : null;

  const spotlightState = localContent.spotlight ?? { events: [], recordings: [], sessions: [] };
  const workSpotlightItems = spotlightState.events
    .map((id) => localContent.work.find((item) => String(item.id) === String(id)))
    .filter((item): item is ContentState['work'][0] => item !== undefined);
  const recordingSpotlightItems = spotlightState.recordings
    .map((id) => localContent.music.find((item) => String(item.id) === String(id)))
    .filter((item): item is ContentState['music'][0] => item?.type === 'release');
  const sessionSpotlightItems = spotlightState.sessions
    .map((id) => localContent.music.find((item) => String(item.id) === String(id)))
    .filter((item): item is ContentState['music'][0] => item?.type === 'mix');

  const applyWorkReorder = (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
    setLocalContent((prev) => {
      const items = [...prev.work];
      const fromIndex = items.findIndex((item) => item.id === draggedId);
      const toIndex = items.findIndex((item) => item.id === targetId);
      if (fromIndex < 0 || toIndex < 0) {
        return prev;
      }
      const reordered = reorderList(items, fromIndex, toIndex, position);
      return { ...prev, work: reordered };
    });
    setWorkOrderDirty(true);
  };

  const applyMusicReorder = (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
    const matchType = musicFilter === 'recordings' ? 'release' : 'mix';
    setLocalContent((prev) => {
      const fullList = [...prev.music];
      const filtered = fullList.filter((item) => item.type === matchType);
      const fromIndex = filtered.findIndex((item) => item.id === draggedId);
      const toIndex = filtered.findIndex((item) => item.id === targetId);

      if (fromIndex < 0 || toIndex < 0) {
        return prev;
      }

      const reordered = reorderList(filtered, fromIndex, toIndex, position);
      let filteredIndex = 0;
      const merged = fullList.map((item) => {
        if (item.type !== matchType) return item;
        const nextItem = reordered[filteredIndex];
        filteredIndex += 1;
        return nextItem;
      });

      return { ...prev, music: merged };
    });
    setMusicOrderDirty(true);
  };

  const canReorderService = (draggedId: string | number, targetId: string | number) => {
    const draggedService = localContent.services.find((service) => service.id === draggedId);
    const targetService = localContent.services.find((service) => service.id === targetId);
    return Boolean(draggedService && targetService && draggedService.type === targetService.type);
  };

  const applyServiceReorder = (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
    setLocalContent((prev) => {
      const fullList = [...prev.services];
      const fromIndex = fullList.findIndex((service) => service.id === draggedId);
      const toIndex = fullList.findIndex((service) => service.id === targetId);
      if (fromIndex < 0 || toIndex < 0) {
        return prev;
      }

      const draggedService = fullList[fromIndex];
      const targetService = fullList[toIndex];
      if (!draggedService || !targetService || draggedService.type !== targetService.type) {
        return prev;
      }

      const type = draggedService.type;
      const filtered = fullList.filter((service) => service.type === type);
      const filteredFrom = filtered.findIndex((service) => service.id === draggedId);
      const filteredTo = filtered.findIndex((service) => service.id === targetId);
      if (filteredFrom < 0 || filteredTo < 0) {
        return prev;
      }

      const reordered = reorderList(filtered, filteredFrom, filteredTo, position);
      let filteredIndex = 0;
      const merged = fullList.map((service) => {
        if (service.type !== type) return service;
        const nextItem = reordered[filteredIndex];
        filteredIndex += 1;
        return nextItem;
      });

      return { ...prev, services: merged };
    });
  };

  const applySpotlightReorder =
    (group: SpotlightGroup) =>
    (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
      setLocalContent((prev) => {
        const spotlight = prev.spotlight ?? { events: [], recordings: [], sessions: [] };
        const list = [...spotlight[group]];
        const fromIndex = list.findIndex((spotId) => String(spotId) === String(draggedId));
        const toIndex = list.findIndex((spotId) => String(spotId) === String(targetId));

        if (fromIndex < 0 || toIndex < 0) {
          return prev;
        }

        const reordered = reorderList(list, fromIndex, toIndex, position);
        return {
          ...prev,
          spotlight: {
            ...spotlight,
            [group]: reordered
          }
        };
      });
    };

  const workDrag = useDragReorder({ onReorder: applyWorkReorder });
  const musicDrag = useDragReorder({ onReorder: applyMusicReorder });
  const serviceDrag = useDragReorder({ canDragOver: canReorderService, onReorder: applyServiceReorder });
  const spotlightEventsDrag = useDragReorder({ onReorder: applySpotlightReorder('events') });
  const spotlightRecordingsDrag = useDragReorder({ onReorder: applySpotlightReorder('recordings') });
  const spotlightSessionsDrag = useDragReorder({ onReorder: applySpotlightReorder('sessions') });

  const applyValueReorder = (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
    setLocalContent((prev) => {
      const items = [...prev.about.values];
      const fromIndex = items.findIndex((item) => item.id === draggedId);
      const toIndex = items.findIndex((item) => item.id === targetId);
      if (fromIndex < 0 || toIndex < 0) {
        return prev;
      }
      const reordered = reorderList(items, fromIndex, toIndex, position);
      return {
        ...prev,
        about: {
          ...prev.about,
          values: reordered
        }
      };
    });
    setValuesOrderDirty(true);
  };

  const applyTeamReorder = (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
    setLocalContent((prev) => {
      const items = [...prev.about.team];
      const fromIndex = items.findIndex((item) => item.id === draggedId);
      const toIndex = items.findIndex((item) => item.id === targetId);
      if (fromIndex < 0 || toIndex < 0) {
        return prev;
      }
      const reordered = reorderList(items, fromIndex, toIndex, position);
      return {
        ...prev,
        about: {
          ...prev.about,
          team: reordered
        }
      };
    });
    setTeamOrderDirty(true);
  };

  const applyPartnerReorder = (draggedId: string | number, targetId: string | number, position: 'above' | 'below') => {
    setLocalContent((prev) => {
      const items = [...prev.about.partners];
      const fromIndex = items.findIndex((item) => item.id === draggedId);
      const toIndex = items.findIndex((item) => item.id === targetId);
      if (fromIndex < 0 || toIndex < 0) {
        return prev;
      }
      const reordered = reorderList(items, fromIndex, toIndex, position);
      return {
        ...prev,
        about: {
          ...prev.about,
          partners: reordered
        }
      };
    });
    setPartnersOrderDirty(true);
  };

  const valuesDrag = useDragReorder({ onReorder: applyValueReorder });
  const teamDrag = useDragReorder({ onReorder: applyTeamReorder });
  const partnersDrag = useDragReorder({ onReorder: applyPartnerReorder });

  const tabLabels: Record<string, string> = {
    hero: 'Hero',
    services: 'Services',
    work: 'Events',
    culture: 'Music',
    about: 'About',
    contact: 'Contact'
  };

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setAuthError(null);

    try {
      await api.login(email, password);
      setIsAuthenticated(true);
      setAuthError(null);
      setPassword(''); // Clear password for security
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed. Please check your credentials.');
      setIsAuthenticated(false);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      // Even if logout fails, clear local state
      if (import.meta.env.DEV) {
        console.error('Logout error:', error);
      }
    } finally {
      setIsAuthenticated(false);
      setEmail('');
      setPassword('');
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError(null);

    try {
      const updatedHero = await persistHeroChanges();
      const updatedServices = await persistServicesChanges();
      const updatedWork = await persistWorkChanges();
      const updatedMusic = await persistMusicChanges();
      const workIdMap = buildIdMap(localContent.work, updatedWork);
      const musicIdMap = buildIdMap(localContent.music, updatedMusic);
      const updatedSpotlight = syncSpotlightWithItems(
        localContent.spotlight ?? { events: [], recordings: [], sessions: [] },
        updatedWork,
        updatedMusic,
        workIdMap,
        musicIdMap
      );
      const updatedEvents = await persistEventsSectionChanges();
      const updatedCultural = await persistCulturalSectionChanges();
      const updatedContact = await persistContactChanges();
      const updatedProfile = await persistAboutProfileChanges();
      const updatedStory = await persistAboutStoryChanges();
      const updatedValues = await persistAboutValuesChanges();
      const updatedTeam = await persistTeamChanges();
      const updatedPartners = await persistPartnerChanges();

      const updatedContent = {
        ...localContent,
        hero: updatedHero,
        services: updatedServices,
        work: updatedWork,
        music: updatedMusic,
        events: updatedEvents ?? localContent.events,
        cultural: updatedCultural,
        contact: updatedContact,
        about: {
          ...localContent.about,
          profile: updatedProfile,
          story: updatedStory,
          values: updatedValues,
          team: updatedTeam,
          partners: updatedPartners
        },
        spotlight: updatedSpotlight
      };

      await persistEventCategoryChanges();
      await persistSpotlightChanges(updatedSpotlight);
      await updateContent(updatedContent);
      setLocalContent(updatedContent);
      originalWorkRef.current = updatedWork;
      originalMusicRef.current = updatedMusic;
      setWorkOrderDirty(false);
      setMusicOrderDirty(false);
      setValuesOrderDirty(false);
      setTeamOrderDirty(false);
      setPartnersOrderDirty(false);

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Save failed';
      setSaveError(message);
      if (import.meta.env.DEV) {
        console.error('Save failed:', error);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const getPersistedId = (id?: string | number): number | null => {
    const numeric =
      typeof id === 'number'
        ? id
        : typeof id === 'string' && id.trim()
          ? Number(id)
          : NaN;

    if (!Number.isFinite(numeric) || numeric <= 0) {
      return null;
    }

    return numeric;
  };

  const buildIdMap = (previousItems: any[], nextItems: any[]) => {
    const map = new Map<string, number>();
    previousItems.forEach((item, index) => {
      const nextItem = nextItems[index];
      if (!nextItem) return;
      const previousId = item?.id;
      const nextId = nextItem?.id;
      if (previousId === undefined || nextId === undefined) return;
      if (String(previousId) !== String(nextId)) {
        const persistedNextId = getPersistedId(nextId);
        if (persistedNextId !== null) {
          map.set(String(previousId), persistedNextId);
        }
      }
    });
    return map;
  };

  const remapSpotlightIds = (ids: Array<string | number>, idMap: Map<string, number>) =>
    ids.map((id) => idMap.get(String(id)) ?? id);

  const normalizeSpotlightList = (
    ids: Array<string | number>,
    validIds: Set<string>,
    limit: number
  ) => {
    const seen = new Set<string>();
    const normalized: Array<string | number> = [];
    ids.forEach((id) => {
      const key = String(id);
      if (seen.has(key) || !validIds.has(key)) return;
      seen.add(key);
      normalized.push(id);
    });
    return normalized.slice(0, limit);
  };

  const areArraysEqual = (left: string[], right: string[]) => {
    if (left.length !== right.length) return false;
    return left.every((value, index) => value === right[index]);
  };

  const syncSpotlightWithItems = (
    spotlight: ContentState['spotlight'],
    updatedWork: any[],
    updatedMusic: any[],
    workIdMap: Map<string, number>,
    musicIdMap: Map<string, number>
  ): ContentState['spotlight'] => {
    const workIds = new Set(updatedWork.map((item) => String(item.id)));
    const musicIds = new Set(updatedMusic.map((item) => String(item.id)));
    const remappedEvents = remapSpotlightIds(spotlight.events, workIdMap);
    const remappedRecordings = remapSpotlightIds(spotlight.recordings, musicIdMap);
    const remappedSessions = remapSpotlightIds(spotlight.sessions, musicIdMap);

    return {
      events: normalizeSpotlightList(remappedEvents, workIds, MAX_EVENT_SPOTLIGHT),
      recordings: normalizeSpotlightList(remappedRecordings, musicIds, MAX_MUSIC_SPOTLIGHT),
      sessions: normalizeSpotlightList(remappedSessions, musicIds, MAX_MUSIC_SPOTLIGHT)
    };
  };

  const toPersistedIds = (ids: Array<string | number>) =>
    ids
      .map((id) => getPersistedId(id))
      .filter((id): id is number => id !== null);

  const normalizeExternalUrl = (item: any): string => {
    const raw = (item.externalUrl || item.link || '').trim();
    if (!raw) return '';
    return raw.replace(/[&?]+$/, '');
  };

  const extractEmbedUrl = (rawValue: string): string => {
    const trimmed = rawValue.trim();
    if (!trimmed) return '';
    if (trimmed.toLowerCase().includes('<iframe')) {
      const match = trimmed.match(/src=["']([^"']+)["']/i);
      return match ? match[1] : '';
    }
    return trimmed;
  };

  const hasMusicChanged = (item: any, original: any): boolean => {
    const provider = item.provider || 'soundcloud';
    const originalProvider = original.provider || 'soundcloud';
    const externalUrl = normalizeExternalUrl(item);
    const originalExternalUrl = normalizeExternalUrl(original);
    const safeItemFormat = getSafeMusicFormat(item.type || 'release', item.format || '');
    const safeOriginalFormat = getSafeMusicFormat(original.type || 'release', original.format || '');

    if (provider !== originalProvider) return true;
    if (item.title !== original.title) return true;
    if (item.artist !== original.artist) return true;
    if (item.catalogNumber !== original.catalogNumber) return true;
    if (safeItemFormat !== safeOriginalFormat) return true;
    if (item.type !== original.type) return true;
    if (item.image !== original.image) return true;
    if (externalUrl !== originalExternalUrl) return true;

    if (provider === 'bandcamp') {
      return (item.embedUrl || '') !== (original.embedUrl || '');
    }

    return item.embedUrl ? item.embedUrl !== original.embedUrl : false;
  };

  const buildMusicPayload = (item: any) => {
    const provider = item.provider || 'soundcloud';
    const externalUrl = normalizeExternalUrl(item);
    const embedUrl = extractEmbedUrl(item.embedUrl || '');
    const safeFormat = getSafeMusicFormat(item.type || 'release', item.format || '');

    if (!externalUrl) {
      throw new Error(`Music item "${item.title || 'Untitled'}" requires an external URL.`);
    }

    const payload: any = {
      title: item.title,
      artist: item.artist,
      catalogNumber: item.catalogNumber,
      format: safeFormat,
      type: item.type,
      image: item.image,
      provider,
      externalUrl,
    };

    if (provider === 'bandcamp') {
      if (!embedUrl) {
        throw new Error(`Bandcamp item "${item.title || 'Untitled'}" requires an embed URL.`);
      }
      if (!embedUrl.includes('bandcamp.com/EmbeddedPlayer')) {
        throw new Error(`Bandcamp item "${item.title || 'Untitled'}" embed URL must include bandcamp.com/EmbeddedPlayer.`);
      }
      payload.embedUrl = embedUrl;
    } else if (embedUrl) {
      if (!embedUrl.includes('w.soundcloud.com/player')) {
        throw new Error(`SoundCloud item "${item.title || 'Untitled'}" embed URL must include w.soundcloud.com/player.`);
      }
      payload.embedUrl = embedUrl;
    }

    if (provider === 'soundcloud' && !externalUrl.includes('soundcloud.com')) {
      throw new Error(`SoundCloud item "${item.title || 'Untitled'}" external URL must be on soundcloud.com.`);
    }

    if (provider === 'bandcamp' && !externalUrl.includes('bandcamp.com')) {
      throw new Error(`Bandcamp item "${item.title || 'Untitled'}" external URL must be on bandcamp.com.`);
    }

    return payload;
  };

  const hasWorkChanged = (item: any, original: any): boolean => {
    if (item.title !== original.title) return true;
    if (item.category !== original.category) return true;
    if (item.description !== original.description) return true;
    if (item.image !== original.image) return true;
    return false;
  };

  const buildWorkPayload = (item: any) => {
    if (!item.title) {
      throw new Error('Event title is required.');
    }
    if (!item.category) {
      throw new Error(`Event "${item.title}" requires a category.`);
    }
    if (!item.image) {
      throw new Error(`Event "${item.title}" requires an image URL.`);
    }

    return {
      title: item.title,
      category: item.category,
      description: item.description || '',
      image: item.image
    };
  };

  const persistWorkChanges = async () => {
    const originalWork = originalWorkRef.current || [];
    const originalById = new Map<number, any>();
    originalWork.forEach((item) => {
      const id = getPersistedId(item.id);
      if (id !== null) {
        originalById.set(id, item);
      }
    });

    const nextWork = localContent.work.map((item) => ({ ...item }));
    const seenIds = new Set<number>();

    for (let i = 0; i < nextWork.length; i += 1) {
      const item = nextWork[i];
      const id = getPersistedId(item.id);

      if (id !== null) {
        seenIds.add(id);
      }

      if (id === null || !originalById.has(id)) {
        try {
          const created = await api.createWorkItem(buildWorkPayload(item));
          nextWork[i] = { ...item, ...created };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Event create failed.';
          throw new Error(`Event "${item.title || 'Untitled'}" failed: ${message}`);
        }
        continue;
      }

      const original = originalById.get(id);
      if (!hasWorkChanged(item, original)) {
        continue;
      }

      try {
        const updated = await api.updateWorkItem(id, buildWorkPayload(item));
        nextWork[i] = { ...item, ...updated };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Event update failed.';
        throw new Error(`Event "${item.title || 'Untitled'}" failed: ${message}`);
      }
    }

    const deleteIds = Array.from(originalById.keys()).filter((id) => !seenIds.has(id));
    for (const id of deleteIds) {
      try {
        await api.deleteWorkItem(id);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Event delete failed.';
        throw new Error(`Event delete failed: ${message}`);
      }
    }

    const orderedIds = nextWork
      .map((item) => getPersistedId(item.id))
      .filter((id): id is number => id !== null);

    if (workOrderDirty || deleteIds.length > 0) {
      await api.updateWorkOrder(orderedIds);
    }

    return nextWork;
  };

  const persistMusicChanges = async () => {
    const originalMusic = originalMusicRef.current || [];
    const originalById = new Map<number, any>();
    originalMusic.forEach((item) => {
      const id = getPersistedId(item.id);
      if (id !== null) {
        originalById.set(id, item);
      }
    });

    const nextMusic = localContent.music.map((item) => ({ ...item }));
    const seenIds = new Set<number>();

    for (let i = 0; i < nextMusic.length; i += 1) {
      const item = nextMusic[i];
      const id = getPersistedId(item.id);

      if (id !== null) {
        seenIds.add(id);
      }

      if (id === null || !originalById.has(id)) {
        try {
          const created = await api.createMusicItem(buildMusicPayload(item));
          nextMusic[i] = { ...item, ...created };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Music create failed.';
          throw new Error(`Music "${item.title || 'Untitled'}" failed: ${message}`);
        }
        continue;
      }

      const original = originalById.get(id);
      if (!hasMusicChanged(item, original)) {
        continue;
      }

      try {
        const updated = await api.updateMusicItem(id, buildMusicPayload(item));
        nextMusic[i] = { ...item, ...updated };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Music update failed.';
        throw new Error(`Music "${item.title || 'Untitled'}" failed: ${message}`);
      }
    }

    const deleteIds = Array.from(originalById.keys()).filter((id) => !seenIds.has(id));
    for (const id of deleteIds) {
      try {
        await api.deleteMusicItem(id);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Music delete failed.';
        throw new Error(`Music delete failed: ${message}`);
      }
    }

    const orderedIds = nextMusic
      .map((item) => getPersistedId(item.id))
      .filter((id): id is number => id !== null);

    if (musicOrderDirty || deleteIds.length > 0) {
      await api.updateMusicOrder(orderedIds);
    }

    return nextMusic;
  };

  const persistSpotlightChanges = async (spotlight: ContentState['spotlight']) => {
    const payload = {
      events: toPersistedIds(spotlight.events),
      recordings: toPersistedIds(spotlight.recordings),
      sessions: toPersistedIds(spotlight.sessions)
    };

    await api.updateSpotlight(payload);
  };

  const persistEventCategoryChanges = async () => {
    const nextCategories = localContent.eventCategories || eventCategories;
    if (areArraysEqual(nextCategories, originalEventCategoriesRef.current)) {
      return;
    }

    await api.updateWorkCategories(nextCategories);
    originalEventCategoriesRef.current = nextCategories;
  };

  const hasHeroChanged = () => {
    const current = localContent.hero;
    const original = originalHeroRef.current;
    return (
      current.headline !== original.headline ||
      current.subheading !== original.subheading ||
      current.primaryCta !== original.primaryCta ||
      current.secondaryCta !== original.secondaryCta
    );
  };

  const persistHeroChanges = async () => {
    if (!hasHeroChanged()) {
      return localContent.hero;
    }

    const updated = await api.updateHero({
      headline: localContent.hero.headline,
      subheading: localContent.hero.subheading,
      primaryCta: localContent.hero.primaryCta,
      secondaryCta: localContent.hero.secondaryCta
    });
    originalHeroRef.current = { ...updated };
    return updated;
  };

  const hasServicesChanged = () => {
    const current = localContent.services;
    const original = originalServicesRef.current || [];
    if (current.length !== original.length) return true;

    return current.some((service, index) => {
      const originalService = original[index];
      if (!originalService) return true;
      return (
        service.id !== originalService.id ||
        service.title !== originalService.title ||
        service.description !== originalService.description ||
        service.iconName !== originalService.iconName ||
        service.type !== originalService.type ||
        JSON.stringify(service.packages || []) !== JSON.stringify(originalService.packages || [])
      );
    });
  };

  const persistServicesChanges = async () => {
    const originalServices = originalServicesRef.current || [];
    const originalById = new Map<number, any>();
    originalServices.forEach((service) => {
      const id = getPersistedId(service.id);
      if (id !== null) {
        originalById.set(id, service);
      }
    });

    const nextServices = localContent.services.map((service) => cloneService(service));
    const seenIds = new Set<number>();
    let needsUpdate = false;

    for (let i = 0; i < nextServices.length; i += 1) {
      const service = nextServices[i];
      const id = getPersistedId(service.id);
      if (id !== null) {
        seenIds.add(id);
      }
    }

    const deleteIds = Array.from(originalById.keys()).filter((id) => !seenIds.has(id));
    if (deleteIds.length > 0) {
      for (const id of deleteIds) {
        try {
          await api.deleteService(id);
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Service delete failed.';
          throw new Error(`Service delete failed: ${message}`);
        }
      }
      needsUpdate = true;
    }

    for (let i = 0; i < nextServices.length; i += 1) {
      const service = nextServices[i];
      const id = getPersistedId(service.id);

      if (id === null || !originalById.has(id)) {
        try {
          const created = await api.createService({
            title: service.title || 'New Service',
            description: service.description || '',
            type: service.type || 'events',
            iconName: service.iconName || 'Settings',
            packages: service.packages || [],
            order: i
          });
          nextServices[i] = { ...service, ...created };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Service create failed.';
          throw new Error(`Service "${service.title || 'Untitled'}" failed: ${message}`);
        }
        needsUpdate = true;
        continue;
      }

      const original = originalById.get(id);
      if (
        service.title !== original.title ||
        service.description !== original.description ||
        service.iconName !== original.iconName ||
        service.type !== original.type ||
        JSON.stringify(service.packages || []) !== JSON.stringify(original.packages || [])
      ) {
        needsUpdate = true;
      }
    }

    if (needsUpdate || hasServicesChanged()) {
      const payload = nextServices.map((service, index) => ({
        ...service,
        iconName: service.iconName || 'Settings',
        type: service.type || 'events',
        packages: service.packages || [],
        order: index
      }));
      const updated = await api.updateServices(payload);
      originalServicesRef.current = updated.map((service: any) => cloneService(service));
      return updated;
    }

    return nextServices;
  };

  const hasContactChanged = () => {
    const current = localContent.contact;
    const original = originalContactRef.current;
    return (
      current.email !== original.email ||
      current.phone !== original.phone ||
      current.address !== original.address ||
      current.status !== original.status
    );
  };

  const persistContactChanges = async () => {
    if (!hasContactChanged()) {
      return localContent.contact;
    }

    const updated = await api.updateContact({
      email: localContent.contact.email,
      phone: localContent.contact.phone,
      address: localContent.contact.address,
      status: localContent.contact.status
    });
    originalContactRef.current = { ...updated };
    return updated;
  };

  const persistCulturalSectionChanges = async () => {
    const nextCultural = localContent.cultural;
    const originalCultural = originalCulturalRef.current;

    if (
      nextCultural.headline === (originalCultural?.headline ?? '') &&
      nextCultural.subheading === (originalCultural?.subheading ?? '')
    ) {
      return nextCultural;
    }

    const updated = await api.updateCultural({
      headline: nextCultural.headline,
      subheading: nextCultural.subheading
    });
    originalCulturalRef.current = { ...updated };
    return updated;
  };

  const persistEventsSectionChanges = async () => {
    const nextEvents = localContent.events;
    const originalEvents = originalEventsRef.current;

    if (!nextEvents) {
      return nextEvents;
    }

    if (
      nextEvents.headline === (originalEvents?.headline ?? '') &&
      nextEvents.subheading === (originalEvents?.subheading ?? '')
    ) {
      return nextEvents;
    }

    const updated = await api.updateEvents({
      headline: nextEvents.headline,
      subheading: nextEvents.subheading
    });
    originalEventsRef.current = { ...updated };
    return updated;
  };

  const hasAboutProfileChanged = () => {
    const current = localContent.about.profile;
    const original = originalAboutProfileRef.current;
    return (
      current.headline !== original.headline ||
      current.subheading !== original.subheading ||
      current.image !== original.image
    );
  };

  const persistAboutProfileChanges = async () => {
    if (!hasAboutProfileChanged()) {
      return localContent.about.profile;
    }

    const updated = await api.updateAboutProfile({
      headline: localContent.about.profile.headline,
      subheading: localContent.about.profile.subheading,
      image: localContent.about.profile.image
    });
    originalAboutProfileRef.current = { ...updated };
    return updated;
  };

  const hasAboutStoryChanged = () => {
    const current = localContent.about.story;
    const original = originalAboutStoryRef.current;
    return (
      current.title !== original.title ||
      current.body !== original.body ||
      current.imagePrimary !== original.imagePrimary ||
      current.imageSecondary !== original.imageSecondary
    );
  };

  const persistAboutStoryChanges = async () => {
    if (!hasAboutStoryChanged()) {
      return localContent.about.story;
    }

    const updated = await api.updateAboutStory({
      title: localContent.about.story.title,
      body: localContent.about.story.body,
      imagePrimary: localContent.about.story.imagePrimary,
      imageSecondary: localContent.about.story.imageSecondary
    });
    originalAboutStoryRef.current = { ...updated };
    return updated;
  };

  const formatValueNumber = (value: string | undefined, index: number) => {
    const trimmed = (value || '').trim();
    if (trimmed) return trimmed;
    return String(index + 1).padStart(2, '0');
  };

  const hasAboutValueChanged = (item: any, original: any): boolean => {
    return (
      item.title !== original.title ||
      item.desc !== original.desc ||
      item.iconName !== original.iconName ||
      item.num !== original.num
    );
  };

  const buildAboutValuePayload = (item: any, index: number) => {
    if (!item.title) {
      throw new Error('Value title is required.');
    }
    if (!item.desc) {
      throw new Error(`Value "${item.title}" requires a description.`);
    }

    return {
      title: item.title,
      description: item.desc,
      iconName: item.iconName || 'Zap',
      number: formatValueNumber(item.num, index)
    };
  };

  const persistAboutValuesChanges = async () => {
    const originalValues = originalAboutValuesRef.current || [];
    const originalById = new Map<number, any>();
    originalValues.forEach((item) => {
      const id = getPersistedId(item.id);
      if (id !== null) {
        originalById.set(id, item);
      }
    });

    const nextValues = localContent.about.values.map((item) => ({ ...item }));
    const seenIds = new Set<number>();

    for (let i = 0; i < nextValues.length; i += 1) {
      const item = nextValues[i];
      const id = getPersistedId(item.id);

      if (id !== null) {
        seenIds.add(id);
      }

      if (id === null || !originalById.has(id)) {
        try {
          const created = await api.createAboutValue({
            ...buildAboutValuePayload(item, i),
            order: i
          });
          nextValues[i] = { ...item, ...created };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Value create failed.';
          throw new Error(`Value "${item.title || 'Untitled'}" failed: ${message}`);
        }
        continue;
      }

      const original = originalById.get(id);
      if (!hasAboutValueChanged(item, original)) {
        continue;
      }

      try {
        const updated = await api.updateAboutValue(id, buildAboutValuePayload(item, i));
        nextValues[i] = { ...item, ...updated };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Value update failed.';
        throw new Error(`Value "${item.title || 'Untitled'}" failed: ${message}`);
      }
    }

    const deleteIds = Array.from(originalById.keys()).filter((id) => !seenIds.has(id));
    for (const id of deleteIds) {
      try {
        await api.deleteAboutValue(id);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Value delete failed.';
        throw new Error(`Value delete failed: ${message}`);
      }
    }

    const orderedIds = nextValues
      .map((item) => getPersistedId(item.id))
      .filter((id): id is number => id !== null);

    if (valuesOrderDirty || deleteIds.length > 0) {
      await api.updateAboutValuesOrder(orderedIds);
    }

    originalAboutValuesRef.current = nextValues.map((item) => ({ ...item }));
    return nextValues;
  };

  const hasTeamMemberChanged = (item: any, original: any): boolean => {
    return (
      item.name !== original.name ||
      item.role !== original.role ||
      item.bg !== original.bg ||
      item.bio !== original.bio ||
      item.image !== original.image
    );
  };

  const buildTeamMemberPayload = (item: any) => {
    if (!item.name) {
      throw new Error('Team member name is required.');
    }
    if (!item.role) {
      throw new Error(`Team member "${item.name}" requires a role.`);
    }
    if (!item.bio) {
      throw new Error(`Team member "${item.name}" requires a bio.`);
    }
    if (!item.bg) {
      throw new Error(`Team member "${item.name}" requires a background.`);
    }
    if (!item.image) {
      throw new Error(`Team member "${item.name}" requires an image.`);
    }

    return {
      name: item.name,
      role: item.role,
      background: item.bg,
      bio: item.bio,
      image: item.image
    };
  };

  const persistTeamChanges = async () => {
    const originalTeam = originalAboutTeamRef.current || [];
    const originalById = new Map<number, any>();
    originalTeam.forEach((item) => {
      const id = getPersistedId(item.id);
      if (id !== null) {
        originalById.set(id, item);
      }
    });

    const nextTeam = localContent.about.team.map((item) => ({ ...item }));
    const seenIds = new Set<number>();

    for (let i = 0; i < nextTeam.length; i += 1) {
      const item = nextTeam[i];
      const id = getPersistedId(item.id);

      if (id !== null) {
        seenIds.add(id);
      }

      if (id === null || !originalById.has(id)) {
        try {
          const created = await api.createTeamMember({
            ...buildTeamMemberPayload(item),
            order: i
          });
          nextTeam[i] = { ...item, ...created };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Team create failed.';
          throw new Error(`Team "${item.name || 'Untitled'}" failed: ${message}`);
        }
        continue;
      }

      const original = originalById.get(id);
      if (!hasTeamMemberChanged(item, original)) {
        continue;
      }

      try {
        const updated = await api.updateTeamMember(id, buildTeamMemberPayload(item));
        nextTeam[i] = { ...item, ...updated };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Team update failed.';
        throw new Error(`Team "${item.name || 'Untitled'}" failed: ${message}`);
      }
    }

    const deleteIds = Array.from(originalById.keys()).filter((id) => !seenIds.has(id));
    for (const id of deleteIds) {
      try {
        await api.deleteTeamMember(id);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Team delete failed.';
        throw new Error(`Team delete failed: ${message}`);
      }
    }

    const orderedIds = nextTeam
      .map((item) => getPersistedId(item.id))
      .filter((id): id is number => id !== null);

    if (teamOrderDirty || deleteIds.length > 0) {
      await api.updateTeamOrder(orderedIds);
    }

    originalAboutTeamRef.current = nextTeam.map((item) => ({ ...item }));
    return nextTeam;
  };

  const hasPartnerChanged = (item: any, original: any): boolean => item.name !== original.name;

  const buildPartnerPayload = (item: any) => {
    if (!item.name) {
      throw new Error('Partner name is required.');
    }

    return {
      name: item.name
    };
  };

  const persistPartnerChanges = async () => {
    const originalPartners = originalAboutPartnersRef.current || [];
    const originalById = new Map<number, any>();
    originalPartners.forEach((item) => {
      const id = getPersistedId(item.id);
      if (id !== null) {
        originalById.set(id, item);
      }
    });

    const nextPartners = localContent.about.partners.map((item) => ({ ...item }));
    const seenIds = new Set<number>();

    for (let i = 0; i < nextPartners.length; i += 1) {
      const item = nextPartners[i];
      const id = getPersistedId(item.id);

      if (id !== null) {
        seenIds.add(id);
      }

      if (id === null || !originalById.has(id)) {
        try {
          const created = await api.createPartner({
            ...buildPartnerPayload(item),
            order: i
          });
          nextPartners[i] = { ...item, ...created };
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Partner create failed.';
          throw new Error(`Partner "${item.name || 'Untitled'}" failed: ${message}`);
        }
        continue;
      }

      const original = originalById.get(id);
      if (!hasPartnerChanged(item, original)) {
        continue;
      }

      try {
        const updated = await api.updatePartner(id, buildPartnerPayload(item));
        nextPartners[i] = { ...item, ...updated };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Partner update failed.';
        throw new Error(`Partner "${item.name || 'Untitled'}" failed: ${message}`);
      }
    }

    const deleteIds = Array.from(originalById.keys()).filter((id) => !seenIds.has(id));
    for (const id of deleteIds) {
      try {
        await api.deletePartner(id);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Partner delete failed.';
        if (message.includes('No query results for model') || message.includes('404')) {
          continue;
        }
        throw new Error(`Partner delete failed: ${message}`);
      }
    }

    const orderedIds = nextPartners
      .map((item) => getPersistedId(item.id))
      .filter((id): id is number => id !== null);

    if (partnersOrderDirty || deleteIds.length > 0) {
      await api.updatePartnerOrder(orderedIds);
    }

    originalAboutPartnersRef.current = nextPartners.map((item) => ({ ...item }));
    return nextPartners;
  };

  const handleChange = (
    section: keyof ContentState,
    field: string,
    value: string | number,
    index?: number,
    subField?: string,
    deepSubField?: string
  ) => {
    setLocalContent((prev) => {
      const nextContent: ContentState = { ...prev };

      if (index !== undefined) {
        if (deepSubField && subField) {
          if (section === 'about') {
            const aboutSection = { ...prev.about };
            if (subField === 'team') {
              const list = [...aboutSection.team];
              if (list[index]) {
                list[index] = { ...list[index], [deepSubField]: value } as TeamMember;
              }
              aboutSection.team = list;
            } else if (subField === 'values') {
              const list = [...aboutSection.values];
              if (list[index]) {
                list[index] = { ...list[index], [deepSubField]: value } as ValueItem;
              }
              aboutSection.values = list;
            } else if (subField === 'partners') {
              const list = [...aboutSection.partners];
              if (list[index]) {
                list[index] = { ...list[index], [deepSubField]: value } as PartnerItem;
              }
              aboutSection.partners = list;
            }
            nextContent.about = aboutSection;
          }
        } else if (subField) {
          if (section === 'work') {
            const items = [...prev.work];
            if (items[index]) {
              items[index] = { ...items[index], [subField]: value } as typeof items[number];
            }
            nextContent.work = items;
          } else if (section === 'music') {
            const items = [...prev.music];
            if (items[index]) {
              items[index] = { ...items[index], [subField]: value } as typeof items[number];
            }
            nextContent.music = items;
          } else if (section === 'services') {
            const items = [...prev.services];
            if (items[index]) {
              items[index] = { ...items[index], [subField]: value } as typeof items[number];
            }
            nextContent.services = items;
          }
        }
      } else if (subField) {
        if (section === 'about') {
          nextContent.about = {
            ...prev.about,
            [field]: {
              ...(prev.about as any)[field],
              [subField]: value
            }
          };
        }
      } else {
        if (section === 'hero') {
          nextContent.hero = { ...prev.hero, [field]: value } as ContentState['hero'];
        } else if (section === 'events') {
          nextContent.events = { ...prev.events, [field]: value } as ContentState['events'];
        } else if (section === 'cultural') {
          nextContent.cultural = { ...prev.cultural, [field]: value } as ContentState['cultural'];
        } else if (section === 'contact') {
          nextContent.contact = { ...prev.contact, [field]: value } as ContentState['contact'];
        }
      }

      return nextContent;
    });
  };

  // --- ARRAY MANAGEMENT HANDLERS ---
  const handleAddItem = (section: 'work' | 'music' | 'about', subSection?: 'team' | 'partners' | 'values') => {
     if (section === 'work' || section === 'music') {
        openAddModal(section);
        return;
     }

     const id = Date.now().toString();

     if (section === 'about' && subSection === 'team') {
        setLocalContent((prev) => ({
          ...prev,
          about: {
            ...prev.about,
            team: [
              ...prev.about.team,
              {
                id,
                name: 'New Member',
                role: 'Role Title',
                bio: 'Bio description...',
                bg: 'Background info...',
                image: 'https://picsum.photos/600/800?grayscale'
              }
            ]
          }
        }));
        setTeamOrderDirty(true);
        setExpandedTeamIds((prev) => ({ ...prev, [id]: true }));
     } else if (section === 'about' && subSection === 'values') {
        setLocalContent((prev) => {
          const nextIndex = prev.about.values.length + 1;
          return {
            ...prev,
            about: {
              ...prev.about,
              values: [
                ...prev.about.values,
                {
                  id,
                  title: 'New Value',
                  desc: '',
                  iconName: 'Zap',
                  num: String(nextIndex).padStart(2, '0')
                }
              ]
            }
          };
        });
        setValuesOrderDirty(true);
        setExpandedValueIds((prev) => ({ ...prev, [id]: true }));
     } else if (section === 'about' && subSection === 'partners') {
        setLocalContent((prev) => ({
          ...prev,
          about: {
            ...prev.about,
            partners: [
              ...prev.about.partners,
              {
                id,
                name: 'New Partner'
              }
            ]
          }
        }));
        setPartnersOrderDirty(true);
        setExpandedPartnerIds((prev) => ({ ...prev, [id]: true }));
     }
  };

  const handleAddService = () => {
    setNewServiceDraft({
      title: '',
      description: '',
      iconName: 'Settings',
      type: serviceTypeCounts.events >= MAX_SERVICES_PER_TYPE ? 'music' : 'events',
      packages: []
    });
    setServiceModalError(null);
    setIsServiceModalOpen(true);
  };

  const closeServiceModal = () => {
    setIsServiceModalOpen(false);
    setServiceModalError(null);
  };

  const handleCreateServiceFromModal = () => {
    const trimmedTitle = newServiceDraft.title.trim();
    if (!trimmedTitle) {
      setServiceModalError('Please provide a service title.');
      return;
    }

    if (serviceTypeCounts[newServiceDraft.type] >= MAX_SERVICES_PER_TYPE) {
      setServiceModalError(`Only ${MAX_SERVICES_PER_TYPE} services are allowed for ${newServiceDraft.type}.`);
      return;
    }

    setLocalContent((prev) => ({
      ...prev,
      services: [
        ...prev.services,
        {
          id: Date.now().toString(),
          title: trimmedTitle,
          description: newServiceDraft.description,
          iconName: newServiceDraft.iconName,
          type: newServiceDraft.type,
          packages: normalizeServicePackages(newServiceDraft.packages)
        }
      ]
    }));
    closeServiceModal();
  };

  const handleDeleteService = (index: number) => {
    if (!confirm('Delete this service?')) return;
    const newContent: ContentState = { ...localContent };
    newContent.services = newContent.services.filter((_, i) => i !== index);
    setLocalContent(newContent);
    setActiveServicePackagesIndex(null);
  };

  const toggleExpandedService = (id: string | number | undefined) => {
    if (!id) return;
    setExpandedServiceIds((prev) => ({ ...prev, [String(id)]: !prev[String(id)] }));
  };

  const handleServiceTypeChange = (index: number, nextType: 'events' | 'music') => {
    const current = localContent.services[index];
    if (!current || current.type === nextType) {
      return;
    }

    if (serviceTypeCounts[nextType] >= MAX_SERVICES_PER_TYPE) {
      setServiceModalError(`Only ${MAX_SERVICES_PER_TYPE} services are allowed for ${nextType}.`);
      return;
    }

    setServiceModalError(null);
    setLocalContent((prev) => {
      const nextServices = prev.services.map((service, idx) =>
        idx === index ? { ...service, type: nextType } : service
      );
      return { ...prev, services: nextServices };
    });
  };

  const openServicePackagesModal = (index: number) => {
    setActiveServicePackagesIndex(index);
  };

  const closeServicePackagesModal = () => {
    setActiveServicePackagesIndex(null);
  };

  const updateServicePackages = (serviceIndex: number, updater: (packages: any[]) => any[]) => {
    setLocalContent((prev) => {
      const nextServices = prev.services.map((service, idx) => {
        if (idx !== serviceIndex) return service;
        const nextPackages = updater(service.packages || []);
        return { ...service, packages: normalizeServicePackages(nextPackages) };
      });
      return { ...prev, services: nextServices };
    });
  };

  const handleAddServicePackage = (serviceIndex: number) => {
    const serviceType = localContent.services[serviceIndex]?.type;
    const defaultCta =
      serviceType === 'music'
        ? 'contact:music'
        : serviceType === 'events'
          ? 'contact:event'
          : 'contact:general';
    updateServicePackages(serviceIndex, (packages) => [
      ...packages,
      {
        id: `${Date.now()}-${packages.length}`,
        name: '',
        description: '',
        bullets: [],
        image: '',
        duration: '',
        price: '',
        ctaLabel: '',
        ctaUrl: defaultCta,
        notes: ''
      }
    ]);
  };

  const handleDeleteServicePackage = (serviceIndex: number, packageIndex: number) => {
    updateServicePackages(serviceIndex, (packages) => packages.filter((_, idx) => idx !== packageIndex));
  };

  const handleServicePackageFieldChange = (
    serviceIndex: number,
    packageIndex: number,
    field: string,
    value: string | string[]
  ) => {
    updateServicePackages(serviceIndex, (packages) =>
      packages.map((pkg, idx) => (idx === packageIndex ? { ...pkg, [field]: value } : pkg))
    );
  };

  const handleDeleteItem = (section: 'work' | 'music' | 'about', index: number, subSection?: 'team' | 'partners' | 'values') => {
      if(!confirm("Delete this item?")) return;
      const newContent: ContentState = { ...localContent };
      
      if (subSection && section === 'about') {
          if (subSection === 'team') {
            const removedId = newContent.about.team[index]?.id;
            newContent.about = {
              ...newContent.about,
              team: newContent.about.team.filter((_, i) => i !== index)
            };
            setTeamOrderDirty(true);
            if (removedId !== undefined) {
              setExpandedTeamIds((prev) => {
                const next = { ...prev };
                delete next[String(removedId)];
                return next;
              });
            }
          } else if (subSection === 'values') {
            const removedId = newContent.about.values[index]?.id;
            newContent.about = {
              ...newContent.about,
              values: newContent.about.values.filter((_, i) => i !== index)
            };
            setValuesOrderDirty(true);
            if (removedId !== undefined) {
              setExpandedValueIds((prev) => {
                const next = { ...prev };
                delete next[String(removedId)];
                return next;
              });
            }
          } else if (subSection === 'partners') {
            const removedId = newContent.about.partners[index]?.id;
            newContent.about = {
              ...newContent.about,
              partners: newContent.about.partners.filter((_, i) => i !== index)
            };
            setPartnersOrderDirty(true);
            if (removedId !== undefined) {
              setExpandedPartnerIds((prev) => {
                const next = { ...prev };
                delete next[String(removedId)];
                return next;
              });
            }
          }
      } else if (section === 'work') {
          const removedId = newContent.work[index]?.id;
          newContent.work = newContent.work.filter((_, i) => i !== index);
          setWorkOrderDirty(true);
          if (removedId !== undefined) {
            const spotlight = newContent.spotlight ?? { events: [], recordings: [], sessions: [] };
            newContent.spotlight = {
              ...spotlight,
              events: spotlight.events.filter((spotId) => String(spotId) !== String(removedId))
            };
          }
      } else if (section === 'music') {
          const removedId = newContent.music[index]?.id;
          newContent.music = newContent.music.filter((_, i) => i !== index);
          setMusicOrderDirty(true);
          if (removedId !== undefined) {
            const spotlight = newContent.spotlight ?? { events: [], recordings: [], sessions: [] };
            newContent.spotlight = {
              ...spotlight,
              recordings: spotlight.recordings.filter((spotId) => String(spotId) !== String(removedId)),
              sessions: spotlight.sessions.filter((spotId) => String(spotId) !== String(removedId))
            };
          }
      }
      setLocalContent(newContent);
  };

  const handleDeleteMusicById = (id: string | number | undefined) => {
    if (id === undefined) return;
    const index = localContent.music.findIndex((item) => item.id === id);
    if (index < 0) return;
    handleDeleteItem('music', index);
  };

  const openAddModal = (section: 'work' | 'music') => {
    setAddModalSection(section);
    setAddModalError(null);
    setIsWorkImageUploading(false);
    setIsMusicImageUploading(false);
    setCategoryError(null);

    if (section === 'work') {
      setNewWorkDraft({
        title: '',
        category: eventCategories[0] || EVENT_CATEGORIES[0],
        description: '',
        image: ''
      });
    } else {
      setNewMusicDraft({
        title: '',
        artist: '',
        catalogNumber: '',
        format: RELEASE_FORMATS[0],
        type: 'release',
        image: '',
        provider: 'soundcloud',
        externalUrl: '',
        embedUrl: ''
      });
    }
  };

  const closeAddModal = () => {
    setAddModalSection(null);
    setAddModalError(null);
    setIsWorkImageUploading(false);
    setIsMusicImageUploading(false);
  };

  const handleCreateFromModal = () => {
    if (addModalSection === 'work') {
      if (isWorkImageUploading) {
        setAddModalError('Image upload in progress. Please wait.');
        return;
      }
      if (!newWorkDraft.title.trim() || !newWorkDraft.category.trim() || !newWorkDraft.image.trim()) {
        setAddModalError('Events require a title, category, and image URL.');
        return;
      }

      const id = Date.now().toString();
      setLocalContent((prev) => ({
        ...prev,
        work: [
          ...prev.work,
          {
            id,
            title: newWorkDraft.title.trim(),
            category: newWorkDraft.category.trim(),
            description: newWorkDraft.description.trim(),
            image: newWorkDraft.image.trim()
          }
        ]
      }));
      setWorkOrderDirty(true);
      setExpandedWorkIds((prev) => ({ ...prev, [id]: true }));
      closeAddModal();
      return;
    }

    if (addModalSection === 'music') {
      if (isMusicImageUploading) {
        setAddModalError('Image upload in progress. Please wait.');
        return;
      }

      const modalEmbedUrl = extractEmbedUrl(newMusicDraft.embedUrl);

      if (
        !newMusicDraft.title.trim() ||
        !newMusicDraft.artist.trim() ||
        !newMusicDraft.catalogNumber.trim() ||
        !newMusicDraft.format.trim() ||
        !newMusicDraft.image.trim() ||
        !newMusicDraft.externalUrl.trim()
      ) {
        setAddModalError('Music requires title, artist, catalog #, format, image, and external URL.');
        return;
      }

      if (newMusicDraft.provider === 'bandcamp' && !modalEmbedUrl.trim()) {
        setAddModalError('Bandcamp items require an embed URL.');
        return;
      }

      const id = Date.now().toString();
      setLocalContent((prev) => ({
        ...prev,
        music: [
          ...prev.music,
          {
            id,
            title: newMusicDraft.title.trim(),
            artist: newMusicDraft.artist.trim(),
            catalogNumber: newMusicDraft.catalogNumber.trim(),
            format: newMusicDraft.format.trim(),
            type: newMusicDraft.type,
            image: newMusicDraft.image.trim(),
            provider: newMusicDraft.provider,
            externalUrl: newMusicDraft.externalUrl.trim(),
            embedUrl: modalEmbedUrl.trim()
          }
        ]
      }));
      setMusicOrderDirty(true);
      setExpandedMusicIds((prev) => ({ ...prev, [id]: true }));
      closeAddModal();
    }
  };

  const toggleExpandedWork = (id: string | number | undefined) => {
    if (id === undefined) return;
    const key = String(id);
    setExpandedWorkIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExpandedMusic = (id: string | number | undefined) => {
    if (id === undefined) return;
    const key = String(id);
    setExpandedMusicIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExpandedValue = (id: string | number | undefined) => {
    if (id === undefined) return;
    const key = String(id);
    setExpandedValueIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExpandedTeam = (id: string | number | undefined) => {
    if (id === undefined) return;
    const key = String(id);
    setExpandedTeamIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExpandedPartner = (id: string | number | undefined) => {
    if (id === undefined) return;
    const key = String(id);
    setExpandedPartnerIds((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleMusicTypeChange = (index: number, nextType: 'release' | 'mix') => {
    setLocalContent((prev) => {
      const nextMusic = [...prev.music];
      const item = nextMusic[index];
      if (!item) {
        return prev;
      }
      const formatOptions = getMusicFormatOptions(nextType);
      const nextFormat = formatOptions.includes(item.format) ? item.format : formatOptions[0];
      nextMusic[index] = { ...item, type: nextType, format: nextFormat };
      return { ...prev, music: nextMusic };
    });
  };

  const updateSpotlightList = (
    group: SpotlightGroup,
    updater: (list: Array<string | number>) => Array<string | number>
  ) => {
    setLocalContent((prev) => {
      const spotlight = prev.spotlight ?? { events: [], recordings: [], sessions: [] };
      const nextList = updater([...spotlight[group]]);
      return {
        ...prev,
        spotlight: {
          ...spotlight,
          [group]: nextList
        }
      };
    });
  };

  const isSpotlightSelected = (group: SpotlightGroup, id: string | number) => {
    const spotlight = localContent.spotlight ?? { events: [], recordings: [], sessions: [] };
    return spotlight[group].some((spotId) => String(spotId) === String(id));
  };

  const handleToggleSpotlight = (
    group: SpotlightGroup,
    id: string | number,
    limit: number,
    setError: React.Dispatch<React.SetStateAction<string | null>>,
    errorMessage: string
  ) => {
    if (id === '') {
      return;
    }
    updateSpotlightList(group, (list) => {
      const existingIndex = list.findIndex((spotId) => String(spotId) === String(id));
      if (existingIndex >= 0) {
        setError(null);
        return list.filter((spotId) => String(spotId) !== String(id));
      }

      if (list.length >= limit) {
        setError(errorMessage);
        return list;
      }

      setError(null);
      return [...list, id];
    });
  };

  const handleRemoveSpotlightItem = (group: SpotlightGroup, id: string | number) => {
    updateSpotlightList(group, (list) => list.filter((spotId) => String(spotId) !== String(id)));
  };

  const normalizeCategoryName = (name: string) => name.trim();
  const setEventCategoriesState = (nextCategories: string[]) => {
    setEventCategories(nextCategories);
    setLocalContent((prev) => ({
      ...prev,
      eventCategories: nextCategories
    }));
  };

  const handleAddCategory = () => {
    const name = normalizeCategoryName(newCategoryName);
    if (!name) {
      setCategoryError('Category name is required.');
      return;
    }

    if (eventCategories.some((category) => category.toLowerCase() === name.toLowerCase())) {
      setCategoryError('Category already exists.');
      return;
    }

    setEventCategoriesState([...eventCategories, name]);
    setNewCategoryName('');
    setCategoryError(null);
  };

  const startEditingCategory = (currentName: string) => {
    setEditingCategoryName(currentName);
    setEditingCategoryValue(currentName);
    setCategoryError(null);
  };

  const cancelEditingCategory = () => {
    setEditingCategoryName(null);
    setEditingCategoryValue('');
  };

  const commitEditingCategory = () => {
    if (!editingCategoryName) return;
    const nextName = normalizeCategoryName(editingCategoryValue);
    if (!nextName || nextName === editingCategoryName) {
      cancelEditingCategory();
      return;
    }

    if (eventCategories.some((category) => category.toLowerCase() === nextName.toLowerCase())) {
      setCategoryError('Category already exists.');
      return;
    }

    const currentName = editingCategoryName;
    const nextCategories = eventCategories.map((category) => (category === currentName ? nextName : category));
    setEventCategoriesState(nextCategories);
    setLocalContent((prev) => ({
      ...prev,
      work: prev.work.map((item) =>
        item.category === currentName ? { ...item, category: nextName } : item
      ),
    }));
    setNewWorkDraft((prev) =>
      prev.category === currentName ? { ...prev, category: nextName } : prev
    );
    setCategoryError(null);
    cancelEditingCategory();
  };

  const handleRemoveCategory = (name: string) => {
    if (!confirm(`Remove category "${name}"? Items using it will be reassigned.`)) return;

    const remaining = eventCategories.filter((category) => category !== name);
    const fallback = remaining[0] || 'Uncategorized';

    const nextCategories = remaining.length ? remaining : [fallback];
    setEventCategoriesState(nextCategories);
    setLocalContent((prev) => ({
      ...prev,
      work: prev.work.map((item) =>
        item.category === name ? { ...item, category: fallback } : item
      ),
    }));
    setCategoryError(null);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex justify-end">
      <div className="w-full md:w-[720px] lg:w-[900px] xl:w-[1040px] bg-brand-black border-l border-brand-gunmetal h-full shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col relative">
        
        {/* Header */}
        <div className="shrink-0 bg-brand-black/95 backdrop-blur border-b border-brand-gunmetal p-6 flex justify-between items-center z-10">
          <div>
            <h2 className="text-white font-display font-bold text-xl flex items-center gap-2">
              CMS Database
              {isAuthenticated && <span className="text-[10px] bg-brand-teal text-white px-1 rounded font-mono">LIVE</span>}
            </h2>
            <p className="text-brand-silver text-xs font-mono">
              {isAuthenticated ? "ACCESS GRANTED // EDIT MODE" : "RESTRICTED ACCESS"}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated && (
              <button 
                onClick={handleLogout}
                className="text-brand-gunmetal hover:text-brand-teal text-xs font-mono transition-colors"
                title="Logout"
              >
                LOGOUT
              </button>
            )}
            <button onClick={onClose} className="text-brand-silver hover:text-white transition-colors">
              <X />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto relative">
          
          {!isAuthenticated ? (
            /* Login View */
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-brand-black">
              <div className="w-full max-w-xs space-y-8">
                 <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-brand-gunmetal/20 rounded-full flex items-center justify-center mx-auto border border-brand-gunmetal mb-4">
                      <Lock className="w-6 h-6 text-brand-silver" />
                    </div>
                    <h3 className="text-white font-display font-bold text-2xl tracking-tight">System Locked</h3>
                    <p className="text-brand-gunmetal text-xs font-mono uppercase">Enter Administrative Key</p>
                 </div>

                 <form onSubmit={handleLogin} className="space-y-4">
                    <div className="relative">
                      <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email Address"
                        autoFocus
                        required
                        className={`w-full bg-neutral-900 border ${authError ? 'border-red-500 text-red-500' : 'border-brand-gunmetal text-white'} p-4 text-center font-mono focus:outline-none focus:border-brand-teal transition-all`}
                      />
                    </div>
                    <div className="relative">
                      <input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                        className={`w-full bg-neutral-900 border ${authError ? 'border-red-500 text-red-500' : 'border-brand-gunmetal text-white'} p-4 text-center font-mono tracking-[0.5em] focus:outline-none focus:border-brand-teal transition-all`}
                      />
                    </div>
                    
                    {authError && (
                      <p className="text-red-500 text-center text-xs font-mono animate-pulse">ACCESS DENIED // {authError.toUpperCase()}</p>
                    )}

                    <Button 
                      type="submit" 
                      fullWidth 
                      className={authError ? "!border-red-500 !text-red-500" : ""}
                      disabled={isLoggingIn}
                    >
                       {isLoggingIn ? 'Authenticating...' : 'Authenticate'}
                    </Button>
                 </form>
              </div>
            </div>
          ) : (
            /* CMS View */
            <div className="p-6 space-y-8 pb-24">
              
              {/* Tabs */}
              <div className="flex border-b border-brand-gunmetal overflow-x-auto mb-8 sticky top-0 bg-brand-black z-10 -mx-6 px-6 pt-2">
                {['hero', 'services', 'work', 'culture', 'about', 'contact'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-6 py-4 text-xs font-mono uppercase tracking-widest transition-colors whitespace-nowrap border-b-2 ${
                      activeTab === tab 
                        ? 'text-brand-teal border-brand-teal bg-brand-teal/5' 
                        : 'text-brand-silver border-transparent hover:text-white hover:border-brand-gunmetal'
                    }`}
                  >
                    {tabLabels[tab]}
                  </button>
                ))}
              </div>

              {/* --- HERO TAB --- */}
              {activeTab === 'hero' && (
                <HeroTab
                  hero={localContent.hero}
                  onFieldChange={(field, value) => handleChange('hero', field, value)}
                />
              )}

              {/* --- SERVICES TAB --- */}
              {activeTab === 'services' && (
                <ServicesTab
                  services={localContent.services}
                  servicesByType={servicesByType}
                  serviceTypeCounts={serviceTypeCounts}
                  maxServicesPerType={MAX_SERVICES_PER_TYPE}
                  isServiceLimitReached={isServiceLimitReached}
                  serviceModalError={serviceModalError}
                  expandedServiceIds={expandedServiceIds}
                  serviceDrag={serviceDrag}
                  onAddService={handleAddService}
                  onDeleteService={handleDeleteService}
                  onToggleExpanded={toggleExpandedService}
                  onServiceFieldChange={(index, field, value) =>
                    handleChange('services', '', value, index, field)
                  }
                  onServiceTypeChange={handleServiceTypeChange}
                  onOpenPackages={openServicePackagesModal}
                />
              )}

              {/* --- WORK TAB --- */}
              {activeTab === 'work' && (
                <WorkTab
                  eventsHeadline={localContent.events.headline}
                  eventsSubheading={localContent.events.subheading}
                  workItems={localContent.work}
                  eventCategories={eventCategories}
                  newCategoryName={newCategoryName}
                  categoryError={categoryError}
                  editingCategoryName={editingCategoryName}
                  editingCategoryValue={editingCategoryValue}
                  expandedWorkIds={expandedWorkIds}
                  maxEventSpotlight={MAX_EVENT_SPOTLIGHT}
                  workSpotlightItems={workSpotlightItems}
                  workSpotlightError={workSpotlightError}
                  workDrag={workDrag}
                  spotlightDrag={spotlightEventsDrag}
                  onEventsFieldChange={(field, value) => handleChange('events', field, value)}
                  onAddEvent={() => handleAddItem('work')}
                  onCategoryNameChange={(value) => {
                    setNewCategoryName(value);
                    if (categoryError) {
                      setCategoryError(null);
                    }
                  }}
                  onAddCategory={handleAddCategory}
                  onStartEditingCategory={startEditingCategory}
                  onEditingCategoryChange={setEditingCategoryValue}
                  onCommitEditingCategory={commitEditingCategory}
                  onCancelEditingCategory={cancelEditingCategory}
                  onRemoveCategory={handleRemoveCategory}
                  onToggleExpanded={toggleExpandedWork}
                  onDeleteEvent={(index) => handleDeleteItem('work', index)}
                  onEventFieldChange={(index, field, value) => handleChange('work', '', value, index, field)}
                  onToggleSpotlight={(id) =>
                    handleToggleSpotlight(
                      'events',
                      id,
                      MAX_EVENT_SPOTLIGHT,
                      setWorkSpotlightError,
                      `Select up to ${MAX_EVENT_SPOTLIGHT} events.`
                    )
                  }
                  onRemoveSpotlight={(id) => handleRemoveSpotlightItem('events', id)}
                  isSpotlightSelected={(id) => isSpotlightSelected('events', id)}
                />
              )}

              {/* --- CULTURE / MUSIC TAB --- */}
              {activeTab === 'culture' && (
                <MusicTab
                  culturalHeadline={localContent.cultural.headline}
                  culturalSubheading={localContent.cultural.subheading}
                  musicItems={localContent.music}
                  filteredMusic={filteredMusic}
                  musicFilter={musicFilter}
                  expandedMusicIds={expandedMusicIds}
                  recordingSpotlightItems={recordingSpotlightItems}
                  sessionSpotlightItems={sessionSpotlightItems}
                  musicSpotlightError={musicSpotlightError}
                  maxMusicSpotlight={MAX_MUSIC_SPOTLIGHT}
                  musicDrag={musicDrag}
                  spotlightRecordingsDrag={spotlightRecordingsDrag}
                  spotlightSessionsDrag={spotlightSessionsDrag}
                  onCulturalFieldChange={(field, value) => handleChange('cultural', field, value)}
                  onAddMusic={() => handleAddItem('music')}
                  onMusicFilterChange={setMusicFilter}
                  onToggleExpanded={toggleExpandedMusic}
                  onDeleteMusic={handleDeleteMusicById}
                  onMusicFieldChange={(index, field, value) => handleChange('music', '', value, index, field)}
                  onMusicTypeChange={handleMusicTypeChange}
                  onToggleSpotlight={(group, id) =>
                    handleToggleSpotlight(
                      group,
                      id,
                      MAX_MUSIC_SPOTLIGHT,
                      setMusicSpotlightError,
                      `Select up to ${MAX_MUSIC_SPOTLIGHT} ${group}.`
                    )
                  }
                  onRemoveSpotlight={(group, id) => handleRemoveSpotlightItem(group, id)}
                  isSpotlightSelected={(group, id) => isSpotlightSelected(group, id)}
                  getSafeMusicFormat={getSafeMusicFormat}
                  getMusicFormatOptions={getMusicFormatOptions}
                />
              )}

              {/* --- ABOUT TAB --- */}
              {activeTab === 'about' && (
                <AboutTab
                  profile={localContent.about.profile}
                  story={localContent.about.story}
                  values={localContent.about.values}
                  team={localContent.about.team}
                  partners={localContent.about.partners}
                  expandedValueIds={expandedValueIds}
                  expandedTeamIds={expandedTeamIds}
                  expandedPartnerIds={expandedPartnerIds}
                  valuesDrag={valuesDrag}
                  teamDrag={teamDrag}
                  partnersDrag={partnersDrag}
                  onProfileFieldChange={(field, value) => handleChange('about', 'profile', value, undefined, field)}
                  onStoryFieldChange={(field, value) => handleChange('about', 'story', value, undefined, field)}
                  onValueFieldChange={(index, field, value) => handleChange('about', '', value, index, 'values', field)}
                  onTeamFieldChange={(index, field, value) => handleChange('about', '', value, index, 'team', field)}
                  onPartnerFieldChange={(index, value) => handleChange('about', '', value, index, 'partners', 'name')}
                  onAddValue={() => handleAddItem('about', 'values')}
                  onAddTeam={() => handleAddItem('about', 'team')}
                  onAddPartner={() => handleAddItem('about', 'partners')}
                  onDeleteValue={(index) => handleDeleteItem('about', index, 'values')}
                  onDeleteTeam={(index) => handleDeleteItem('about', index, 'team')}
                  onDeletePartner={(index) => handleDeleteItem('about', index, 'partners')}
                  onToggleValueExpanded={toggleExpandedValue}
                  onToggleTeamExpanded={toggleExpandedTeam}
                  onTogglePartnerExpanded={toggleExpandedPartner}
                />
              )}

              {/* --- CONTACT TAB --- */}
              {activeTab === 'contact' && (
                <ContactTab
                  contact={localContent.contact}
                  onFieldChange={(field, value) => handleChange('contact', field, value)}
                />
              )}

            </div>
          )}
        </div>

        {isServiceModalOpen && (
          <div className="absolute inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="w-full max-w-lg bg-brand-black border border-brand-gunmetal rounded shadow-2xl max-h-[80vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-brand-gunmetal/40">
                <h3 className="text-white font-display font-bold text-lg">New Service</h3>
                <button onClick={closeServiceModal} className="text-brand-silver hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {serviceModalError && (
                  <p className="text-red-400 text-xs font-mono">{serviceModalError}</p>
                )}
                <Input
                  label="Title"
                  value={newServiceDraft.title}
                  onChange={(v: string) => setNewServiceDraft((prev) => ({ ...prev, title: v }))}
                />
                <div>
                  <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Type</label>
                  <select
                    value={newServiceDraft.type}
                    onChange={(e) => setNewServiceDraft((prev) => ({ ...prev, type: e.target.value as 'events' | 'music' }))}
                    className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                  >
                    <option value="events" disabled={serviceTypeCounts.events >= MAX_SERVICES_PER_TYPE}>
                      Events
                    </option>
                    <option value="music" disabled={serviceTypeCounts.music >= MAX_SERVICES_PER_TYPE}>
                      Music
                    </option>
                  </select>
                </div>
                <IconPicker
                  label="Icon"
                  value={newServiceDraft.iconName}
                  onChange={(v: string) => setNewServiceDraft((prev) => ({ ...prev, iconName: v }))}
                />
                <TextArea
                  label="Description"
                  value={newServiceDraft.description}
                  onChange={(v: string) => setNewServiceDraft((prev) => ({ ...prev, description: v }))}
                />
              </div>
              <div className="flex justify-end gap-3 p-6 border-t border-brand-gunmetal/40">
                <Button
                  onClick={closeServiceModal}
                  className="!py-2 !px-4 !bg-white !text-red-700 !border-red-300 lg:hover:!bg-red-600 lg:hover:!border-red-600 lg:hover:!text-white"
                >
                  Cancel
                </Button>
                <Button onClick={handleCreateServiceFromModal} className="!py-2 !px-4">
                  Create
                </Button>
              </div>
            </div>
          </div>
        )}

        {activeServiceForPackages && (
          <div className="absolute inset-0 z-[130] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="w-full max-w-2xl bg-brand-black border border-brand-gunmetal rounded shadow-2xl max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-brand-gunmetal/40">
                <div>
                  <p className="text-[10px] text-brand-gunmetal font-mono uppercase">Service Packages</p>
                  <h3 className="text-white font-display font-bold text-lg">{activeServiceForPackages.title || 'Service'}</h3>
                </div>
                <button onClick={closeServicePackagesModal} className="text-brand-silver hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {activeServiceForPackages.packages?.length === 0 && (
                  <p className="text-[10px] text-brand-gunmetal font-mono">No packages yet. Add one to start building.</p>
                )}

                {activeServiceForPackages.packages?.map((pkg, pkgIndex) => (
                  <div key={pkg.id || pkgIndex} className="border border-brand-gunmetal rounded p-4 bg-brand-gunmetal/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-brand-silver font-mono uppercase tracking-widest">
                        Package {pkgIndex + 1}
                      </p>
                      <button
                        onClick={() => handleDeleteServicePackage(activeServicePackagesIndex as number, pkgIndex)}
                        className="text-neutral-500 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <Input
                      label="Name"
                      value={pkg.name}
                      onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'name', v)}
                    />
                    <ImageUploader
                      label="Package Image"
                      value={pkg.image || ''}
                      onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'image', v)}
                      allowUrlInput
                    />
                    <TextArea
                      label="Description"
                      value={pkg.description}
                      onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'description', v)}
                    />
                    <TextArea
                      label="Package Breakdown (one line per item)"
                      value={(pkg.bullets || []).join('\n')}
                      onChange={(v: string) =>
                        handleServicePackageFieldChange(
                          activeServicePackagesIndex as number,
                          pkgIndex,
                          'bullets',
                          v.split('\n')
                        )
                      }
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="Duration"
                        value={pkg.duration}
                        onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'duration', v)}
                      />
                      <Input
                        label="Price"
                        value={pkg.price}
                        onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'price', v)}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label="CTA Label"
                        value={pkg.ctaLabel}
                        onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'ctaLabel', v)}
                      />
                      <div>
                        <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">CTA Destination</label>
                        <select
                          value={normalizeServiceCtaTarget(pkg.ctaUrl)}
                          onChange={(e) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'ctaUrl', e.target.value)}
                          className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                        >
                          {SERVICE_CTA_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <TextArea
                      label="Notes"
                      value={pkg.notes}
                      onChange={(v: string) => handleServicePackageFieldChange(activeServicePackagesIndex as number, pkgIndex, 'notes', v)}
                    />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between p-6 border-t border-brand-gunmetal/40">
                <p className="text-[10px] text-brand-gunmetal font-mono">
                  Packages are saved with the service entry.
                </p>
                <Button onClick={() => handleAddServicePackage(activeServicePackagesIndex as number)} className="!py-2 !px-4 text-[10px] flex items-center gap-2">
                  <Plus className="w-3 h-3" /> Add Package
                </Button>
              </div>
            </div>
          </div>
        )}

        {addModalSection && (
          <div className="absolute inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="w-full max-w-lg bg-brand-black border border-brand-gunmetal rounded shadow-2xl max-h-[80vh] flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-brand-gunmetal/40">
                <h3 className="text-white font-display font-bold text-lg">
                  {addModalSection === 'work' ? 'New Event' : 'New Music Item'}
                </h3>
                <button onClick={closeAddModal} className="text-brand-silver hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {addModalError && (
                  <p className="text-red-400 text-xs font-mono">{addModalError}</p>
                )}

                {addModalSection === 'work' ? (
                  <div className="space-y-4">
                    <Input
                      label="Title"
                      value={newWorkDraft.title}
                      onChange={(v: string) => setNewWorkDraft((prev) => ({ ...prev, title: v }))}
                    />
                    <div>
                      <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Category</label>
                      <select
                        value={newWorkDraft.category}
                        onChange={(e) => setNewWorkDraft((prev) => ({ ...prev, category: e.target.value }))}
                        className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                      >
                        {eventCategories.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <ImageUploader
                      label="Event Image"
                      value={newWorkDraft.image}
                      onChange={(v: string) => setNewWorkDraft((prev) => ({ ...prev, image: v }))}
                      allowUrlInput
                      onUploadStateChange={setIsWorkImageUploading}
                    />
                    <TextArea
                      label="Description"
                      value={newWorkDraft.description}
                      onChange={(v: string) => setNewWorkDraft((prev) => ({ ...prev, description: v }))}
                    />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Input
                      label="Title"
                      value={newMusicDraft.title}
                      onChange={(v: string) => setNewMusicDraft((prev) => ({ ...prev, title: v }))}
                    />
                    <Input
                      label="Artist"
                      value={newMusicDraft.artist}
                      onChange={(v: string) => setNewMusicDraft((prev) => ({ ...prev, artist: v }))}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Catalog #"
                        value={newMusicDraft.catalogNumber}
                        onChange={(v: string) => setNewMusicDraft((prev) => ({ ...prev, catalogNumber: v }))}
                      />
                      <div>
                        <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Type</label>
                        <select
                          value={newMusicDraft.type}
                          onChange={(e) => {
                            const nextType = e.target.value as 'release' | 'mix';
                            const options = getMusicFormatOptions(nextType);
                            setNewMusicDraft((prev) => ({
                              ...prev,
                              type: nextType,
                              format: options.includes(prev.format) ? prev.format : options[0]
                            }));
                          }}
                          className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                        >
                          <option value="release">Release</option>
                          <option value="mix">Session</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Format</label>
                        <select
                          value={getSafeMusicFormat(newMusicDraft.type, newMusicDraft.format)}
                          onChange={(e) => setNewMusicDraft((prev) => ({ ...prev, format: e.target.value }))}
                          className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                        >
                          {getMusicFormatOptions(newMusicDraft.type).map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Provider</label>
                        <select
                          value={newMusicDraft.provider}
                          onChange={(e) => setNewMusicDraft((prev) => ({ ...prev, provider: e.target.value as 'soundcloud' | 'bandcamp' }))}
                          className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                        >
                          <option value="soundcloud">SoundCloud</option>
                          <option value="bandcamp">Bandcamp</option>
                        </select>
                      </div>
                    </div>
                    <ImageUploader
                      label="Cover Image"
                      value={newMusicDraft.image}
                      onChange={(v: string) => setNewMusicDraft((prev) => ({ ...prev, image: v }))}
                      allowUrlInput
                      onUploadStateChange={setIsMusicImageUploading}
                    />
                    <Input
                      label="External URL"
                      value={newMusicDraft.externalUrl}
                      onChange={(v: string) => setNewMusicDraft((prev) => ({ ...prev, externalUrl: v }))}
                    />
                    <Input
                      label="Embed URL (Bandcamp required)"
                      value={newMusicDraft.embedUrl}
                      onChange={(v: string) => setNewMusicDraft((prev) => ({ ...prev, embedUrl: v }))}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 p-6 border-t border-brand-gunmetal/40">
                <Button
                  onClick={closeAddModal}
                  className="!py-2 !px-4 !bg-white !text-red-700 !border-red-300 lg:hover:!bg-red-600 lg:hover:!border-red-600 lg:hover:!text-white"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateFromModal}
                  className="!py-2 !px-4"
                  disabled={isWorkImageUploading || isMusicImageUploading}
                >
                  {(isWorkImageUploading || isMusicImageUploading) ? 'Uploading...' : 'Create'}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        {isAuthenticated && (
          <div className="shrink-0 bg-brand-black border-t border-brand-gunmetal p-6 flex items-center justify-between gap-4 relative z-20">
            <button 
               onClick={() => {
                 if(confirm("Are you sure you want to revert to the default content? All changes will be lost.")) {
                   resetContent();
                   setLocalContent(localContent);
                   window.location.reload();
                 }
               }}
               className="text-brand-gunmetal hover:text-red-500 text-[10px] font-mono flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> FACTORY RESET
            </button>
            
            <div className="flex items-center gap-4">
               {saveError && (
                 <span className="text-red-400 text-xs font-mono flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
                   <X className="w-3 h-3" /> {saveError}
                 </span>
               )}
               {saveSuccess && (
                 <span className="text-brand-teal text-xs font-mono flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
                   <Check className="w-3 h-3" /> SAVED
                 </span>
               )}
               <Button onClick={handleSave} className="!py-3 !px-8 flex items-center gap-2 min-w-[140px]">
                 {isSaving ? (
                   "Saving..."
                 ) : (
                   <>
                     <Save className="w-4 h-4" /> Save
                   </>
                 )}
               </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
