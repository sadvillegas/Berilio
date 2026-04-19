import React from 'react';
import { ChevronDown, GripVertical, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../Button';
import { ServiceItem } from '../../../types';
import { getIconByName } from '../../../utils/iconMap';
import { IconPicker, Input, SectionHeader, TextArea } from '../AdminPanelFields';

type ServiceType = 'events' | 'music';

interface DragHandlers {
  draggedId: string | number | null;
  dragOverId: string | number | null;
  dragOverPosition: 'above' | 'below' | null;
  handleDragStart: (event: React.DragEvent<HTMLElement>, id: string | number) => void;
  handleDragEnd: () => void;
  handleDragOver: (event: React.DragEvent<HTMLElement>, targetId: string | number) => void;
  handleDrop: (event: React.DragEvent<HTMLElement>, targetId: string | number) => void;
}

interface ServicesTabProps {
  services: ServiceItem[];
  servicesByType: Record<ServiceType, ServiceItem[]>;
  serviceTypeCounts: Record<ServiceType, number>;
  maxServicesPerType: number;
  isServiceLimitReached: boolean;
  serviceModalError: string | null;
  expandedServiceIds: Record<string, boolean>;
  serviceDrag: DragHandlers;
  onAddService: () => void;
  onDeleteService: (index: number) => void;
  onToggleExpanded: (id: string | number | undefined) => void;
  onServiceFieldChange: (index: number, field: 'title' | 'description' | 'iconName', value: string) => void;
  onServiceTypeChange: (index: number, nextType: ServiceType) => void;
  onOpenPackages: (index: number) => void;
}

export const ServicesTab: React.FC<ServicesTabProps> = ({
  services,
  servicesByType,
  serviceTypeCounts,
  maxServicesPerType,
  isServiceLimitReached,
  serviceModalError,
  expandedServiceIds,
  serviceDrag,
  onAddService,
  onDeleteService,
  onToggleExpanded,
  onServiceFieldChange,
  onServiceTypeChange,
  onOpenPackages
}) => (
  <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="flex justify-between items-center">
      <SectionHeader title="Capabilities" subtitle="Service Offerings" />
      <Button
        onClick={onAddService}
        className="!py-2 !px-4 text-[10px] flex items-center gap-2"
        disabled={isServiceLimitReached}
        title={isServiceLimitReached ? 'Service limit reached for both types.' : 'Add service'}
      >
        <Plus className="w-3 h-3" /> Add Service
      </Button>
    </div>
    {serviceModalError && (
      <p className="text-red-400 text-[10px] font-mono">{serviceModalError}</p>
    )}

    <div className="space-y-8">
      {(Object.keys(servicesByType) as ServiceType[]).map((type) => (
        <div key={type} className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-brand-silver font-mono uppercase tracking-widest">
                {type === 'events' ? 'Event Services' : 'Music Services'}
              </p>
              <p className="text-[10px] text-brand-gunmetal font-mono">
                Up to {maxServicesPerType} services per group.
              </p>
            </div>
            <span className="text-[10px] text-brand-gunmetal font-mono uppercase">
              {serviceTypeCounts[type]}/{maxServicesPerType} active
            </span>
          </div>

          {servicesByType[type].length === 0 && (
            <p className="text-[10px] text-brand-gunmetal font-mono">No services configured yet.</p>
          )}

          {servicesByType[type].map((service) => {
            const serviceIndex = services.findIndex((entry) => entry.id === service.id);
            if (serviceIndex < 0) return null;
            const isExpanded = expandedServiceIds[String(service.id)] ?? false;
            const isDropTarget =
              serviceDrag.dragOverId === service.id &&
              serviceDrag.draggedId !== null &&
              serviceDrag.draggedId !== service.id;
            const dropIndicator = isDropTarget
              ? serviceDrag.dragOverPosition === 'above'
                ? 'border-t-2 border-t-brand-teal'
                : 'border-b-2 border-b-brand-teal'
              : '';

            return (
              <div
                key={service.id}
                className={`p-4 border border-brand-gunmetal rounded bg-brand-gunmetal/5 ${serviceDrag.draggedId === service.id ? 'opacity-60' : ''} ${dropIndicator}`}
                onDragOver={(e) => serviceDrag.handleDragOver(e, service.id ?? '')}
                onDrop={(e) => serviceDrag.handleDrop(e, service.id ?? '')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      className="text-neutral-500 hover:text-brand-teal transition-colors cursor-move"
                      draggable
                      onDragStart={(e) => serviceDrag.handleDragStart(e, service.id ?? '')}
                      onDragEnd={serviceDrag.handleDragEnd}
                      title="Drag to reorder"
                    >
                      <GripVertical className="w-4 h-4" />
                    </button>
                    <div className="w-12 h-12 border border-brand-gunmetal/40 bg-brand-black/60 flex items-center justify-center">
                      {getIconByName(service.iconName, "w-5 h-5 text-brand-teal")}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{service.title || 'Untitled Service'}</p>
                      <p className="text-xs text-brand-gunmetal">{type === 'events' ? 'Events' : 'Music'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onDeleteService(serviceIndex)}
                      className="text-neutral-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onToggleExpanded(service.id)}
                      className="text-neutral-500 hover:text-brand-teal transition-colors"
                      aria-label={isExpanded ? 'Collapse' : 'Expand'}
                    >
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-4 border-t border-brand-gunmetal/30 pt-4 space-y-4">
                    <Input
                      label="Title"
                      value={service.title}
                      onChange={(value: string) => onServiceFieldChange(serviceIndex, 'title', value)}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-brand-silver text-[10px] font-mono uppercase mb-2 tracking-wider">Type</label>
                        <select
                          value={service.type}
                          onChange={(e) => onServiceTypeChange(serviceIndex, e.target.value as ServiceType)}
                          className="w-full bg-brand-black border border-brand-gunmetal text-white p-3 text-sm focus:border-brand-teal focus:outline-none transition-all appearance-none"
                        >
                          <option
                            value="events"
                            disabled={service.type !== 'events' && serviceTypeCounts.events >= maxServicesPerType}
                          >
                            Events
                          </option>
                          <option
                            value="music"
                            disabled={service.type !== 'music' && serviceTypeCounts.music >= maxServicesPerType}
                          >
                            Music
                          </option>
                        </select>
                      </div>
                      <IconPicker
                        label="Icon"
                        value={service.iconName}
                        onChange={(value: string) => onServiceFieldChange(serviceIndex, 'iconName', value)}
                      />
                    </div>
                    <TextArea
                      label="Description"
                      value={service.description}
                      onChange={(value: string) => onServiceFieldChange(serviceIndex, 'description', value)}
                    />
                    <div className="flex items-center justify-between gap-4 border border-brand-gunmetal/40 rounded p-3 bg-brand-black/40">
                      <div>
                        <p className="text-xs text-brand-silver font-mono uppercase tracking-widest">Packages</p>
                        <p className="text-[10px] text-brand-gunmetal font-mono">
                          {service.packages?.length || 0} configured
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => onOpenPackages(serviceIndex)}
                        className="!py-2 !px-4 text-[10px]"
                      >
                        Manage Packages
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);
