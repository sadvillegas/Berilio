import React from 'react';
import { ChevronDown, GripVertical, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../Button';
import { AboutContent, PartnerItem, TeamMember, ValueItem } from '../../../types';
import { IconPicker, ImageUploader, Input, SectionHeader, TextArea } from '../AdminPanelFields';

interface DragHandlers {
  draggedId: string | number | null;
  dragOverId: string | number | null;
  dragOverPosition: 'above' | 'below' | null;
  handleDragStart: (event: React.DragEvent<HTMLElement>, id: string | number) => void;
  handleDragEnd: () => void;
  handleDragOver: (event: React.DragEvent<HTMLElement>, targetId: string | number) => void;
  handleDrop: (event: React.DragEvent<HTMLElement>, targetId: string | number) => void;
}

interface AboutTabProps {
  profile: AboutContent['profile'];
  story: AboutContent['story'];
  values: ValueItem[];
  team: TeamMember[];
  partners: PartnerItem[];
  expandedValueIds: Record<string, boolean>;
  expandedTeamIds: Record<string, boolean>;
  expandedPartnerIds: Record<string, boolean>;
  valuesDrag: DragHandlers;
  teamDrag: DragHandlers;
  partnersDrag: DragHandlers;
  onProfileFieldChange: (field: keyof AboutContent['profile'], value: string) => void;
  onStoryFieldChange: (field: keyof AboutContent['story'], value: string) => void;
  onValueFieldChange: (index: number, field: keyof ValueItem, value: string) => void;
  onTeamFieldChange: (index: number, field: keyof TeamMember, value: string) => void;
  onPartnerFieldChange: (index: number, value: string) => void;
  onAddValue: () => void;
  onAddTeam: () => void;
  onAddPartner: () => void;
  onDeleteValue: (index: number) => void;
  onDeleteTeam: (index: number) => void;
  onDeletePartner: (index: number) => void;
  onToggleValueExpanded: (id: string | number | undefined) => void;
  onToggleTeamExpanded: (id: string | number | undefined) => void;
  onTogglePartnerExpanded: (id: string | number | undefined) => void;
}

export const AboutTab: React.FC<AboutTabProps> = ({
  profile,
  story,
  values,
  team,
  partners,
  expandedValueIds,
  expandedTeamIds,
  expandedPartnerIds,
  valuesDrag,
  teamDrag,
  partnersDrag,
  onProfileFieldChange,
  onStoryFieldChange,
  onValueFieldChange,
  onTeamFieldChange,
  onPartnerFieldChange,
  onAddValue,
  onAddTeam,
  onAddPartner,
  onDeleteValue,
  onDeleteTeam,
  onDeletePartner,
  onToggleValueExpanded,
  onToggleTeamExpanded,
  onTogglePartnerExpanded
}) => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    {/* Profile Section */}
    <div className="space-y-4 border-b border-brand-gunmetal pb-8">
      <SectionHeader title="01. Profile" subtitle="Introduction & Ethos" />
      <Input
        label="Headline"
        value={profile.headline}
        onChange={(value: string) => onProfileFieldChange('headline', value)}
      />
      <TextArea
        label="Subheading"
        value={profile.subheading}
        onChange={(value: string) => onProfileFieldChange('subheading', value)}
      />
      <ImageUploader
        label="Hero Image"
        value={profile.image}
        onChange={(value: string) => onProfileFieldChange('image', value)}
      />
    </div>

    {/* Story Section */}
    <div className="space-y-4 border-b border-brand-gunmetal pb-8">
      <SectionHeader title="02. Story" subtitle="Methodology" />
      <Input
        label="Title"
        value={story.title}
        onChange={(value: string) => onStoryFieldChange('title', value)}
      />
      <TextArea
        label="Body Text"
        value={story.body}
        onChange={(value: string) => onStoryFieldChange('body', value)}
        className="h-32"
      />
      <div className="grid grid-cols-2 gap-4">
        <ImageUploader
          label="Image Primary"
          value={story.imagePrimary}
          onChange={(value: string) => onStoryFieldChange('imagePrimary', value)}
        />
        <ImageUploader
          label="Image Secondary"
          value={story.imageSecondary}
          onChange={(value: string) => onStoryFieldChange('imageSecondary', value)}
        />
      </div>
    </div>

    {/* Values Section */}
    <div className="space-y-4 border-b border-brand-gunmetal pb-8">
      <div className="flex justify-between items-center">
        <SectionHeader title="03. Values" subtitle="Core Pillars" />
        <Button onClick={onAddValue} className="!py-1 !px-3 text-[10px] flex items-center gap-1">
          <Plus className="w-3 h-3" /> Add
        </Button>
      </div>
      {values.map((val, idx) => {
        const valueId = val.id ?? idx;
        const isExpanded = expandedValueIds[String(valueId)] ?? false;
        const isDropTarget =
          valuesDrag.dragOverId === valueId &&
          valuesDrag.draggedId !== null &&
          valuesDrag.draggedId !== valueId;
        const dropIndicator = isDropTarget
          ? valuesDrag.dragOverPosition === 'above'
            ? 'border-t-2 border-t-brand-teal'
            : 'border-b-2 border-b-brand-teal'
          : '';

        return (
          <div
            key={valueId}
            className={`p-4 border border-brand-gunmetal rounded bg-brand-gunmetal/5 relative ${
              valuesDrag.draggedId === valueId ? 'opacity-60' : ''
            } ${dropIndicator}`}
            onDragOver={(e) => valuesDrag.handleDragOver(e, valueId)}
            onDrop={(e) => valuesDrag.handleDrop(e, valueId)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                  draggable
                  onDragStart={(e) => valuesDrag.handleDragStart(e, valueId)}
                  onDragEnd={valuesDrag.handleDragEnd}
                  title="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                </button>
                <div>
                  <p className="text-sm text-white font-medium">{val.title || 'Untitled Value'}</p>
                  <p className="text-xs text-brand-gunmetal">
                    VAL_{val.num || String(idx + 1).padStart(2, '0')} · {val.iconName || 'Icon'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => onDeleteValue(idx)} className="text-neutral-500 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onToggleValueExpanded(valueId)}
                  className="text-neutral-500 hover:text-brand-teal transition-colors"
                  aria-label={isExpanded ? 'Collapse' : 'Expand'}
                >
                  <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="mt-4 border-t border-brand-gunmetal/30 pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Title"
                    value={val.title}
                    onChange={(value: string) => onValueFieldChange(idx, 'title', value)}
                />
                <Input
                  label="Number"
                  value={val.num}
                  onChange={(value: string) => onValueFieldChange(idx, 'num', value)}
                />
              </div>
              <IconPicker
                label="Icon"
                value={val.iconName}
                onChange={(value: string) => onValueFieldChange(idx, 'iconName', value)}
              />
              <TextArea
                label="Description"
                value={val.desc}
                onChange={(value: string) => onValueFieldChange(idx, 'desc', value)}
              />
              </div>
            )}
          </div>
        );
      })}
    </div>

    {/* Team Section */}
    <div className="space-y-4 border-b border-brand-gunmetal pb-8">
      <div className="flex justify-between items-center mb-4">
        <SectionHeader title="04. Leadership" subtitle="Team Profiles" />
        <Button onClick={onAddTeam} className="!py-1 !px-3 text-[10px] flex items-center gap-1">
          <Plus className="w-3 h-3" /> Add
        </Button>
      </div>
      {team.map((member, idx) => {
        const memberId = member.id ?? idx;
        const isExpanded = expandedTeamIds[String(memberId)] ?? false;
        const isDropTarget =
          teamDrag.dragOverId === memberId && teamDrag.draggedId !== null && teamDrag.draggedId !== memberId;
        const dropIndicator = isDropTarget
          ? teamDrag.dragOverPosition === 'above'
            ? 'border-t-2 border-t-brand-teal'
            : 'border-b-2 border-b-brand-teal'
          : '';

        return (
          <div
            key={memberId}
            className={`p-4 border border-brand-gunmetal rounded bg-brand-gunmetal/5 relative ${
              teamDrag.draggedId === memberId ? 'opacity-60' : ''
            } ${dropIndicator}`}
            onDragOver={(e) => teamDrag.handleDragOver(e, memberId)}
            onDrop={(e) => teamDrag.handleDrop(e, memberId)}
          >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                draggable
                onDragStart={(e) => teamDrag.handleDragStart(e, memberId)}
                onDragEnd={teamDrag.handleDragEnd}
                title="Drag to reorder"
              >
                <GripVertical className="w-4 h-4" />
              </button>
              <div className="w-12 h-12 border border-brand-gunmetal/40 bg-brand-black/60 overflow-hidden">
                {member.image ? (
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-brand-gunmetal">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm text-white font-medium">{member.name || 'New Member'}</p>
                <p className="text-xs text-brand-gunmetal">{member.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => onDeleteTeam(idx)} className="text-neutral-500 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onToggleTeamExpanded(memberId)}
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
                <div className="w-20">
                  <ImageUploader
                    label="Photo"
                    value={member.image}
                    onChange={(value: string) => onTeamFieldChange(idx, 'image', value)}
                    compact
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <Input
                    label="Name"
                    value={member.name}
                    onChange={(value: string) => onTeamFieldChange(idx, 'name', value)}
                  />
                  <Input
                    label="Role"
                    value={member.role}
                    onChange={(value: string) => onTeamFieldChange(idx, 'role', value)}
                  />
                </div>
              </div>
              <TextArea
                label="Bio"
                value={member.bio}
                onChange={(value: string) => onTeamFieldChange(idx, 'bio', value)}
              />
              <Input
                label="Background"
                value={member.bg}
                onChange={(value: string) => onTeamFieldChange(idx, 'bg', value)}
              />
            </div>
          )}
        </div>
        );
      })}
    </div>

    {/* Partners Section */}
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <SectionHeader title="05. Partners" subtitle="Collaborator List" />
        <Button onClick={onAddPartner} className="!py-1 !px-3 text-[10px] flex items-center gap-1">
          <Plus className="w-3 h-3" /> Add
        </Button>
      </div>
      <div className="space-y-3">
        {partners.map((partner, idx) => {
          const partnerId = partner.id ?? idx;
          const isExpanded = expandedPartnerIds[String(partnerId)] ?? false;
          const isDropTarget =
            partnersDrag.dragOverId === partnerId &&
            partnersDrag.draggedId !== null &&
            partnersDrag.draggedId !== partnerId;
          const dropIndicator = isDropTarget
            ? partnersDrag.dragOverPosition === 'above'
              ? 'border-t-2 border-t-brand-teal'
              : 'border-b-2 border-b-brand-teal'
            : '';

          return (
            <div
              key={partnerId}
              className={`p-3 border border-brand-gunmetal rounded bg-brand-gunmetal/5 relative ${
                partnersDrag.draggedId === partnerId ? 'opacity-60' : ''
              } ${dropIndicator}`}
              onDragOver={(e) => partnersDrag.handleDragOver(e, partnerId)}
              onDrop={(e) => partnersDrag.handleDrop(e, partnerId)}
            >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                  draggable
                  onDragStart={(e) => partnersDrag.handleDragStart(e, partnerId)}
                  onDragEnd={partnersDrag.handleDragEnd}
                  title="Drag to reorder"
                >
                  <GripVertical className="w-4 h-4" />
                </button>
                <div>
                  <p className="text-sm text-white font-medium">{partner.name || 'New Partner'}</p>
                  <p className="text-xs text-brand-gunmetal">Partner {idx + 1}</p>
                </div>
              </div>
            <div className="flex items-center gap-2">
              <button onClick={() => onDeletePartner(idx)} className="text-neutral-500 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onTogglePartnerExpanded(partnerId)}
                className="text-neutral-500 hover:text-brand-teal transition-colors"
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

            {isExpanded && (
              <div className="mt-4 border-t border-brand-gunmetal/30 pt-4">
                <Input
                  label="Partner Name"
                  value={partner.name}
                  onChange={(value: string) => onPartnerFieldChange(idx, value)}
                />
              </div>
            )}
            </div>
          );
        })}
      </div>
    </div>
  </div>
);
