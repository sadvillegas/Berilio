import React from 'react';
import { ChevronDown, GripVertical, Image as ImageIcon, Plus, Star, Trash2 } from 'lucide-react';
import { Button } from '../../Button';
import { WorkItem } from '../../../types';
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

interface WorkTabProps {
  eventsHeadline: string;
  eventsSubheading: string;
  workItems: WorkItem[];
  eventCategories: string[];
  newCategoryName: string;
  categoryError: string | null;
  editingCategoryName: string | null;
  editingCategoryValue: string;
  expandedWorkIds: Record<string, boolean>;
  maxEventSpotlight: number;
  workSpotlightItems: WorkItem[];
  workSpotlightError: string | null;
  workDrag: DragHandlers;
  spotlightDrag: DragHandlers;
  onEventsFieldChange: (field: 'headline' | 'subheading', value: string) => void;
  onAddEvent: () => void;
  onCategoryNameChange: (value: string) => void;
  onAddCategory: () => void;
  onStartEditingCategory: (name: string) => void;
  onEditingCategoryChange: (value: string) => void;
  onCommitEditingCategory: () => void;
  onCancelEditingCategory: () => void;
  onRemoveCategory: (name: string) => void;
  onToggleExpanded: (id: string | number | undefined) => void;
  onDeleteEvent: (index: number) => void;
  onEventFieldChange: (index: number, field: 'image' | 'title' | 'category' | 'description', value: string) => void;
  onToggleSpotlight: (id: string | number) => void;
  onRemoveSpotlight: (id: string | number) => void;
  isSpotlightSelected: (id: string | number) => boolean;
}

export const WorkTab: React.FC<WorkTabProps> = ({
  eventsHeadline,
  eventsSubheading,
  workItems,
  eventCategories,
  newCategoryName,
  categoryError,
  editingCategoryName,
  editingCategoryValue,
  expandedWorkIds,
  maxEventSpotlight,
  workSpotlightItems,
  workSpotlightError,
  workDrag,
  spotlightDrag,
  onEventsFieldChange,
  onAddEvent,
  onCategoryNameChange,
  onAddCategory,
  onStartEditingCategory,
  onEditingCategoryChange,
  onCommitEditingCategory,
  onCancelEditingCategory,
  onRemoveCategory,
  onToggleExpanded,
  onDeleteEvent,
  onEventFieldChange,
  onToggleSpotlight,
  onRemoveSpotlight,
  isSpotlightSelected
}) => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <SectionHeader title="Events Section" subtitle="Homepage Copy" />
    <Input
      label="Headline"
      value={eventsHeadline}
      onChange={(value: string) => onEventsFieldChange('headline', value)}
    />
    <TextArea
      label="Subheading"
      value={eventsSubheading}
      onChange={(value: string) => onEventsFieldChange('subheading', value)}
    />

    <div className="flex flex-wrap items-end justify-between gap-4">
      <SectionHeader title="Selected Events" subtitle="Archive Grid" />
      <div className="flex items-center gap-3">
        <span className="text-[10px] text-brand-gunmetal font-mono uppercase">EDITING {workItems.length} ITEMS</span>
        <Button onClick={onAddEvent} className="!py-2 !px-4 text-[10px] flex items-center gap-2">
          <Plus className="w-3 h-3" /> Add Event
        </Button>
      </div>
    </div>

    <div className="border border-brand-gunmetal rounded bg-brand-gunmetal/5 p-4">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <p className="text-xs text-brand-silver font-mono uppercase tracking-widest">Homepage Spotlight</p>
          <p className="text-[10px] text-brand-gunmetal font-mono mt-2">
            Select up to {maxEventSpotlight} events. Drag to reorder.
          </p>
        </div>
        <span className="text-[10px] text-brand-gunmetal font-mono uppercase">
          {workSpotlightItems.length}/{maxEventSpotlight} selected
        </span>
      </div>
      {workSpotlightError && (
        <p className="text-red-400 text-[10px] font-mono mb-3">{workSpotlightError}</p>
      )}
      {workSpotlightItems.length ? (
        <div className="space-y-2">
          {workSpotlightItems.map((item) => {
            const isDropTarget =
              spotlightDrag.dragOverId === item.id &&
              spotlightDrag.draggedId !== null &&
              spotlightDrag.draggedId !== item.id;
            const dropIndicator = isDropTarget
              ? spotlightDrag.dragOverPosition === 'above'
                ? 'border-t-2 border-t-brand-teal'
                : 'border-b-2 border-b-brand-teal'
              : '';

            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 border border-brand-gunmetal rounded px-3 py-2 text-xs font-mono text-brand-silver ${dropIndicator}`}
                onDragOver={(e) => spotlightDrag.handleDragOver(e, item.id ?? '')}
                onDrop={(e) => spotlightDrag.handleDrop(e, item.id ?? '')}
              >
                <button
                  className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                  draggable
                  onDragStart={(e) => spotlightDrag.handleDragStart(e, item.id ?? '')}
                  onDragEnd={spotlightDrag.handleDragEnd}
                  title="Drag to reorder spotlight"
                >
                  <GripVertical className="w-3 h-3" />
                </button>
                <div className="flex-1">
                  <p className="text-white text-xs">{item.title || 'Untitled Event'}</p>
                  <p className="text-[10px] text-brand-gunmetal">{item.category}</p>
                </div>
                <button
                  onClick={() => onRemoveSpotlight(item.id ?? '')}
                  className="text-neutral-500 hover:text-red-500 transition-colors"
                  aria-label="Remove from spotlight"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-[10px] text-brand-gunmetal font-mono">No spotlight events selected.</p>
      )}
    </div>

    <div className="border border-brand-gunmetal rounded bg-brand-gunmetal/5 p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-brand-silver font-mono uppercase tracking-widest">Categories</p>
          <p className="text-[10px] text-brand-gunmetal font-mono">Manage event types</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={newCategoryName}
            onChange={(e) => onCategoryNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onAddCategory();
              }
            }}
            placeholder="New category"
            className="bg-brand-black border border-brand-gunmetal text-white p-2 text-xs font-mono focus:border-brand-teal focus:outline-none transition-all placeholder:text-brand-gunmetal"
          />
          <Button
            variant="outline"
            onClick={onAddCategory}
            className="!py-2 !px-4 text-[10px] flex items-center gap-2"
          >
            <Plus className="w-3 h-3" /> Add Category
          </Button>
        </div>
      </div>
      {categoryError && (
        <p className="text-red-400 text-[10px] font-mono mb-3">{categoryError}</p>
      )}
      <div className="flex flex-wrap gap-2">
        {eventCategories.map((category) => (
          <div
            key={category}
            className={`inline-flex items-center gap-2 border pl-3 pr-2 py-2 text-xs font-mono transition-colors w-fit ${
              editingCategoryName === category ? 'border-brand-teal text-white' : 'border-brand-gunmetal text-brand-silver hover:border-brand-teal'
            }`}
            onClick={() => {
              if (editingCategoryName !== category) {
                onStartEditingCategory(category);
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (editingCategoryName !== category) {
                  onStartEditingCategory(category);
                }
              }
            }}
          >
            {editingCategoryName === category ? (
              <input
                value={editingCategoryValue}
                onChange={(e) => onEditingCategoryChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    onCommitEditingCategory();
                  }
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    onCancelEditingCategory();
                  }
                }}
                onBlur={onCancelEditingCategory}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                autoFocus
                className="bg-transparent text-white focus:outline-none w-40"
              />
            ) : (
              <span className="cursor-text">{category}</span>
            )}
            <button
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onRemoveCategory(category);
              }}
              className="text-red-400 hover:text-red-300 transition-colors !min-w-0 !min-h-0 !p-0 shrink-0"
              aria-label={`Delete category ${category}`}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>

    {workItems.map((item, idx) => {
      const isExpanded = expandedWorkIds[String(item.id)] ?? false;
      const isDropTarget = workDrag.dragOverId === item.id && workDrag.draggedId !== null && workDrag.draggedId !== item.id;
      const dropIndicator = isDropTarget
        ? workDrag.dragOverPosition === 'above'
          ? 'border-t-2 border-t-brand-teal'
          : 'border-b-2 border-b-brand-teal'
        : '';

      return (
        <div
          key={item.id ?? idx}
          className={`p-4 border border-brand-gunmetal rounded bg-brand-gunmetal/5 relative ${workDrag.draggedId === item.id ? 'opacity-60' : ''} ${dropIndicator}`}
          onDragOver={(e) => workDrag.handleDragOver(e, item.id ?? '')}
          onDrop={(e) => workDrag.handleDrop(e, item.id ?? '')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                draggable
                onDragStart={(e) => workDrag.handleDragStart(e, item.id ?? '')}
                onDragEnd={workDrag.handleDragEnd}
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
                <p className="text-sm text-white font-medium">{item.title || 'Untitled Event'}</p>
                <p className="text-xs text-brand-gunmetal">{item.category}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleSpotlight(item.id ?? '')}
                className="text-neutral-500 hover:text-brand-teal transition-colors"
                aria-label="Toggle spotlight"
              >
                <Star
                  className={`w-4 h-4 ${isSpotlightSelected(item.id ?? '') ? 'text-brand-teal' : 'text-neutral-500'}`}
                  fill={isSpotlightSelected(item.id ?? '') ? 'currentColor' : 'none'}
                />
              </button>
              <button onClick={() => onDeleteEvent(idx)} className="text-neutral-500 hover:text-red-500 transition-colors">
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
              <ImageUploader
                label="Event Image"
                value={item.image}
                onChange={(value: string) => onEventFieldChange(idx, 'image', value)}
                className="mb-2"
                allowUrlInput
              />

              <Input
                label="Title"
                value={item.title}
                onChange={(value: string) => onEventFieldChange(idx, 'title', value)}
              />
              <div>
                <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Category</label>
                <select
                  value={item.category}
                  onChange={(e) => onEventFieldChange(idx, 'category', e.target.value)}
                  className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                >
                  {(eventCategories.includes(item.category) ? eventCategories : [...eventCategories, item.category]).map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <TextArea
                label="Description"
                value={item.description}
                onChange={(value: string) => onEventFieldChange(idx, 'description', value)}
              />
            </div>
          )}
        </div>
      );
    })}
  </div>
);
