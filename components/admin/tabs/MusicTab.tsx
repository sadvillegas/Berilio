import React from 'react';
import { ChevronDown, GripVertical, Image as ImageIcon, Plus, Star, Trash2 } from 'lucide-react';
import { Button } from '../../Button';
import { MusicItem } from '../../../types';
import { ImageUploader, Input, SectionHeader, TextArea } from '../AdminPanelFields';

interface DragHandlers {
  draggedId: string | number | null;
  dragOverId: string | number | null;
  dragOverPosition: 'above' | 'below' | null;
  handleDragStart: (event: React.DragEvent<HTMLElement>, id: string | number) => void;
  handleDragEnd: () => void;
  handleDragOver: (event: React.DragEvent<HTMLElement>, targetId: string | number) => void;
  handleDrop: (event: React.DragEvent<HTMLElement>, targetId: string | number) => void;
}

type SpotlightGroup = 'recordings' | 'sessions';

interface MusicTabProps {
  culturalHeadline: string;
  culturalSubheading: string;
  musicItems: MusicItem[];
  filteredMusic: MusicItem[];
  musicFilter: 'recordings' | 'sessions';
  expandedMusicIds: Record<string, boolean>;
  recordingSpotlightItems: MusicItem[];
  sessionSpotlightItems: MusicItem[];
  musicSpotlightError: string | null;
  maxMusicSpotlight: number;
  musicDrag: DragHandlers;
  spotlightRecordingsDrag: DragHandlers;
  spotlightSessionsDrag: DragHandlers;
  onCulturalFieldChange: (field: 'headline' | 'subheading', value: string) => void;
  onAddMusic: () => void;
  onMusicFilterChange: (value: 'recordings' | 'sessions') => void;
  onToggleExpanded: (id: string | number | undefined) => void;
  onDeleteMusic: (id: string | number | undefined) => void;
  onMusicFieldChange: (index: number, field: 'image' | 'title' | 'artist' | 'catalogNumber' | 'provider' | 'format' | 'externalUrl' | 'embedUrl', value: string) => void;
  onMusicTypeChange: (index: number, nextType: 'release' | 'mix') => void;
  onToggleSpotlight: (group: SpotlightGroup, id: string | number) => void;
  onRemoveSpotlight: (group: SpotlightGroup, id: string | number) => void;
  isSpotlightSelected: (group: SpotlightGroup, id: string | number) => boolean;
  getSafeMusicFormat: (type: 'release' | 'mix', value: string) => string;
  getMusicFormatOptions: (type: 'release' | 'mix') => string[];
}

export const MusicTab: React.FC<MusicTabProps> = ({
  culturalHeadline,
  culturalSubheading,
  musicItems,
  filteredMusic,
  musicFilter,
  expandedMusicIds,
  recordingSpotlightItems,
  sessionSpotlightItems,
  musicSpotlightError,
  maxMusicSpotlight,
  musicDrag,
  spotlightRecordingsDrag,
  spotlightSessionsDrag,
  onCulturalFieldChange,
  onAddMusic,
  onMusicFilterChange,
  onToggleExpanded,
  onDeleteMusic,
  onMusicFieldChange,
  onMusicTypeChange,
  onToggleSpotlight,
  onRemoveSpotlight,
  isSpotlightSelected,
  getSafeMusicFormat,
  getMusicFormatOptions
}) => (
  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <SectionHeader title="Music Section" subtitle="Audio Archive" />
    <Input
      label="Headline"
      value={culturalHeadline}
      onChange={(value: string) => onCulturalFieldChange('headline', value)}
    />
    <TextArea
      label="Subheading"
      value={culturalSubheading}
      onChange={(value: string) => onCulturalFieldChange('subheading', value)}
    />

    <div className="mt-8 space-y-6">
      <div className="flex flex-col gap-3 border-b border-brand-gunmetal pb-4 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs text-brand-silver font-mono uppercase tracking-widest">Music Archive</span>
            <div className="text-[10px] text-brand-gunmetal font-mono mt-1">EDITING {musicItems?.length || 0} ITEMS</div>
          </div>
          <Button onClick={onAddMusic} className="!py-2 !px-4 text-[10px] flex items-center gap-2">
            <Plus className="w-3 h-3" /> Add Music
          </Button>
        </div>
        <div className="flex gap-2 text-[10px] font-mono uppercase tracking-widest">
          <button
            onClick={() => onMusicFilterChange('recordings')}
            className={`px-3 py-1 border ${musicFilter === 'recordings' ? 'border-brand-teal text-brand-teal' : 'border-brand-gunmetal text-brand-silver hover:text-white'}`}
          >
            Recordings
          </button>
          <button
            onClick={() => onMusicFilterChange('sessions')}
            className={`px-3 py-1 border ${musicFilter === 'sessions' ? 'border-brand-teal text-brand-teal' : 'border-brand-gunmetal text-brand-silver hover:text-white'}`}
          >
            Sessions
          </button>
        </div>
      </div>

      <div className="border border-brand-gunmetal rounded bg-brand-gunmetal/5 p-4">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs text-brand-silver font-mono uppercase tracking-widest">Homepage Spotlight</p>
            <p className="text-[10px] text-brand-gunmetal font-mono mt-2">
              Select up to {maxMusicSpotlight} recordings and {maxMusicSpotlight} sessions. Drag to reorder.
            </p>
          </div>
          <span className="text-[10px] text-brand-gunmetal font-mono uppercase">
            {recordingSpotlightItems.length + sessionSpotlightItems.length}/{maxMusicSpotlight * 2} selected
          </span>
        </div>
        {musicSpotlightError && (
          <p className="text-red-400 text-[10px] font-mono mb-3">{musicSpotlightError}</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-[10px] text-brand-silver font-mono uppercase tracking-widest">Recordings</p>
            {recordingSpotlightItems.length ? (
              recordingSpotlightItems.map((item) => {
                const isDropTarget =
                  spotlightRecordingsDrag.dragOverId === item.id &&
                  spotlightRecordingsDrag.draggedId !== null &&
                  spotlightRecordingsDrag.draggedId !== item.id;
                const dropIndicator = isDropTarget
                  ? spotlightRecordingsDrag.dragOverPosition === 'above'
                    ? 'border-t-2 border-t-brand-teal'
                    : 'border-b-2 border-b-brand-teal'
                  : '';

                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 border border-brand-gunmetal rounded px-3 py-2 text-xs font-mono text-brand-silver ${dropIndicator}`}
                    onDragOver={(e) => spotlightRecordingsDrag.handleDragOver(e, item.id ?? '')}
                    onDrop={(e) => spotlightRecordingsDrag.handleDrop(e, item.id ?? '')}
                  >
                    <button
                      className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                      draggable
                      onDragStart={(e) => spotlightRecordingsDrag.handleDragStart(e, item.id ?? '')}
                      onDragEnd={spotlightRecordingsDrag.handleDragEnd}
                      title="Drag to reorder spotlight"
                    >
                      <GripVertical className="w-3 h-3" />
                    </button>
                    <div className="flex-1">
                      <p className="text-white text-xs">{item.title || 'Untitled Track'}</p>
                      <p className="text-[10px] text-brand-gunmetal">{item.artist}</p>
                    </div>
                    <button
                      onClick={() => onRemoveSpotlight('recordings', item.id ?? '')}
                      className="text-neutral-500 hover:text-red-500 transition-colors"
                      aria-label="Remove from spotlight"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="text-[10px] text-brand-gunmetal font-mono">No recordings selected.</p>
            )}
          </div>
          <div className="space-y-2">
            <p className="text-[10px] text-brand-silver font-mono uppercase tracking-widest">Sessions</p>
            {sessionSpotlightItems.length ? (
              sessionSpotlightItems.map((item) => {
                const isDropTarget =
                  spotlightSessionsDrag.dragOverId === item.id &&
                  spotlightSessionsDrag.draggedId !== null &&
                  spotlightSessionsDrag.draggedId !== item.id;
                const dropIndicator = isDropTarget
                  ? spotlightSessionsDrag.dragOverPosition === 'above'
                    ? 'border-t-2 border-t-brand-teal'
                    : 'border-b-2 border-b-brand-teal'
                  : '';

                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 border border-brand-gunmetal rounded px-3 py-2 text-xs font-mono text-brand-silver ${dropIndicator}`}
                    onDragOver={(e) => spotlightSessionsDrag.handleDragOver(e, item.id ?? '')}
                    onDrop={(e) => spotlightSessionsDrag.handleDrop(e, item.id ?? '')}
                  >
                    <button
                      className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                      draggable
                      onDragStart={(e) => spotlightSessionsDrag.handleDragStart(e, item.id ?? '')}
                      onDragEnd={spotlightSessionsDrag.handleDragEnd}
                      title="Drag to reorder spotlight"
                    >
                      <GripVertical className="w-3 h-3" />
                    </button>
                    <div className="flex-1">
                      <p className="text-white text-xs">{item.title || 'Untitled Track'}</p>
                      <p className="text-[10px] text-brand-gunmetal">{item.artist}</p>
                    </div>
                    <button
                      onClick={() => onRemoveSpotlight('sessions', item.id ?? '')}
                      className="text-neutral-500 hover:text-red-500 transition-colors"
                      aria-label="Remove from spotlight"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="text-[10px] text-brand-gunmetal font-mono">No sessions selected.</p>
            )}
          </div>
        </div>
      </div>

      {filteredMusic && filteredMusic.map((item, idx) => {
        const musicIndex = musicItems.findIndex((entry) => entry.id === item.id);
        if (musicIndex < 0) return null;
        const isExpanded = expandedMusicIds[String(item.id)] ?? false;
        const isDropTarget = musicDrag.dragOverId === item.id && musicDrag.draggedId !== null && musicDrag.draggedId !== item.id;
        const dropIndicator = isDropTarget
          ? musicDrag.dragOverPosition === 'above'
            ? 'border-t-2 border-t-brand-teal'
            : 'border-b-2 border-b-brand-teal'
          : '';
        const spotlightGroup: SpotlightGroup = item.type === 'mix' ? 'sessions' : 'recordings';

        return (
          <div
            key={item.id ?? idx}
            className={`p-4 border border-brand-gunmetal rounded bg-brand-gunmetal/5 relative ${musicDrag.draggedId === item.id ? 'opacity-60' : ''} ${dropIndicator}`}
            onDragOver={(e) => musicDrag.handleDragOver(e, item.id ?? '')}
            onDrop={(e) => musicDrag.handleDrop(e, item.id ?? '')}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                  draggable
                  onDragStart={(e) => musicDrag.handleDragStart(e, item.id ?? '')}
                  onDragEnd={musicDrag.handleDragEnd}
                  title="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                </button>
                <div className="w-12 h-12 border border-brand-gunmetal/40 bg-brand-black/60 overflow-hidden">
                  {item.image ? (
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-brand-gunmetal">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm text-white font-medium">{item.title || 'Untitled Track'}</p>
                  <p className="text-xs text-brand-gunmetal">{item.artist}</p>
                </div>
                <span className="text-[10px] font-mono text-brand-teal">{item.catalogNumber}</span>
                <span className="text-[10px] font-mono text-brand-gunmetal uppercase">
                  {item.provider || 'soundcloud'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleSpotlight(spotlightGroup, item.id ?? '')}
                  className="text-neutral-500 hover:text-brand-teal transition-colors"
                  aria-label="Toggle spotlight"
                >
                  <Star
                    className={`w-4 h-4 ${isSpotlightSelected(spotlightGroup, item.id ?? '') ? 'text-brand-teal' : 'text-neutral-500'}`}
                    fill={isSpotlightSelected(spotlightGroup, item.id ?? '') ? 'currentColor' : 'none'}
                  />
                </button>
                <button onClick={() => onDeleteMusic(item.id)} className="text-neutral-500 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onToggleExpanded(item.id)}
                  className="text-neutral-500 hover:text-brand-teal transition-colors"
                  aria-label={isExpanded ? 'Collapse' : 'Expand'}
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="mt-4 border-t border-brand-gunmetal/30 pt-4 space-y-4">
                <div className="flex gap-4">
                  <div className="w-20 shrink-0">
                    <ImageUploader
                      label="Cover"
                      value={item.image}
                  onChange={(value: string) => onMusicFieldChange(musicIndex, 'image', value)}
                      compact
                    />
                  </div>
                  <div className="flex-1 space-y-4">
                    <Input
                      label="Title"
                      value={item.title}
                    onChange={(value: string) => onMusicFieldChange(musicIndex, 'title', value)}
                    />
                    <Input
                      label="Artist"
                      value={item.artist}
                    onChange={(value: string) => onMusicFieldChange(musicIndex, 'artist', value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Cat No."
                    value={item.catalogNumber}
                    onChange={(value: string) => onMusicFieldChange(musicIndex, 'catalogNumber', value)}
                  />

                  <div>
                    <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Type</label>
                    <select
                      value={item.type || 'release'}
                      onChange={(e) => onMusicTypeChange(musicIndex, e.target.value as 'release' | 'mix')}
                      className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                    >
                      <option value="release">Release</option>
                      <option value="mix">Session</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Provider</label>
                    <select
                      value={item.provider || 'soundcloud'}
                      onChange={(e) => onMusicFieldChange(musicIndex, 'provider', e.target.value)}
                      className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                    >
                      <option value="soundcloud">SoundCloud</option>
                      <option value="bandcamp">Bandcamp</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Format</label>
                    <select
                      value={getSafeMusicFormat(item.type || 'release', item.format || '')}
                      onChange={(e) => onMusicFieldChange(musicIndex, 'format', e.target.value)}
                      className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                    >
                      {getMusicFormatOptions(item.type || 'release').map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <Input
                  label="External URL"
                  value={item.externalUrl || item.link || ''}
                  onChange={(value: string) => onMusicFieldChange(musicIndex, 'externalUrl', value)}
                  placeholder="https://soundcloud.com/... or https://artist.bandcamp.com/..."
                />
                <Input
                  label="Embed URL (Bandcamp required)"
                  value={item.embedUrl || ''}
                  onChange={(value: string) => onMusicFieldChange(musicIndex, 'embedUrl', value)}
                  placeholder="https://bandcamp.com/EmbeddedPlayer/..."
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);
