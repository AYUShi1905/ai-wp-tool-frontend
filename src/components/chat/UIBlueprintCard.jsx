import React, { useState } from 'react';
import { Layers, Palette, Database, Smartphone, ChevronDown, ChevronUp, Sparkles, Tag, CheckCircle2 } from 'lucide-react';

export const UIBlueprintCard = ({ blueprint }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showAllColors, setShowAllColors] = useState(false);

  if (!blueprint) return null;

  const {
    section_name,
    section_title,
    layout_type,
    spatial_layout,
    alignment,
    container_width,
    card_layout,
    shape_divider,
    slider_spec,
    color_tokens = {},
    fields = [],
    responsive_notes
  } = blueprint;

  const colorEntries = Object.entries(color_tokens || {});
  const visibleColorEntries = showAllColors ? colorEntries : colorEntries.slice(0, 6);

  return (
    <div className="my-3 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border shadow-card overflow-hidden transition-all duration-200">
      
      {/* Header Bar */}
      <div 
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} UI Blueprint: ${section_title || section_name || 'Component'}`}
        onClick={() => setIsExpanded(prev => !prev)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsExpanded(prev => !prev);
          }
        }}
        className={`px-4 py-3 bg-slate-50/80 dark:bg-dark-card/50 ${
          isExpanded ? 'border-b border-slate-200/80 dark:border-dark-border' : ''
        } flex items-center justify-between cursor-pointer select-none hover:bg-slate-100/70 dark:hover:bg-dark-card/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 border border-brand-200/80 dark:border-brand-500/30 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight">
                {section_title || section_name || 'UI Blueprint'}
              </h4>
              {layout_type && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-dark-card dark:text-slate-300 border border-slate-200 dark:border-dark-border">
                  {layout_type}
                </span>
              )}
              {spatial_layout && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
                  {spatial_layout}
                </span>
              )}
              {alignment && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-dark-card dark:text-slate-400 border border-slate-200 dark:border-dark-border">
                  {alignment}
                </span>
              )}
            </div>
            {section_name && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">
                slug: <span className="text-brand-600 dark:text-brand-400">{section_name}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex text-[10px] font-medium text-slate-400 dark:text-slate-500">
            {fields.length} {fields.length === 1 ? 'field' : 'fields'}
          </span>
          <button
            type="button"
            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md transition-colors"
            aria-label={isExpanded ? 'Collapse blueprint' : 'Expand blueprint'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Content Details */}
      {isExpanded && (
        <div className="p-4 space-y-4 text-xs">
          
          {/* Visual Component & Layout Specs */}
          {(card_layout || slider_spec || shape_divider || container_width) && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-dark-card border border-slate-200/80 dark:border-dark-border space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Visual Layout Specs
              </span>
              <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-700 dark:text-slate-300">
                {container_width && (
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                    Width: {container_width}
                  </span>
                )}
                {card_layout && (
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                    Cards: {card_layout.columns ? `${card_layout.columns} cols` : 'Layout'} {card_layout.gap ? `(gap: ${card_layout.gap})` : ''}
                  </span>
                )}
                {slider_spec && (
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                    Slider: {slider_spec.slides_per_view ? `${slider_spec.slides_per_view} views` : 'Carousel'} {slider_spec.loop ? '• Loop' : ''}
                  </span>
                )}
                {shape_divider && (
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border">
                    Divider: {shape_divider.type} ({shape_divider.position || 'bottom'})
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Color Tokens Swatches */}
          {colorEntries.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                  <Palette className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Color Palette ({colorEntries.length})</span>
                </div>
                {colorEntries.length > 6 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAllColors(prev => !prev);
                    }}
                    className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 hover:underline cursor-pointer"
                  >
                    {showAllColors ? 'Show less' : `+ ${colorEntries.length - 6} more`}
                  </button>
                )}
              </div>

              {/* Visual Palette Swatches Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                {colorEntries.map(([tokenName, hexValue]) => (
                  <div
                    key={tokenName}
                    className="w-5 h-5 rounded-md border border-black/15 dark:border-white/20 shrink-0 shadow-2xs cursor-pointer hover:scale-115 transition-transform"
                    style={{ backgroundColor: hexValue }}
                    title={`${tokenName.replace(/_/g, ' ')}: ${hexValue}`}
                  />
                ))}
              </div>

              {/* Compact 1-Line Token Pills */}
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {visibleColorEntries.map(([tokenName, hexValue]) => (
                  <div
                    key={tokenName}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-50 dark:bg-dark-card border border-slate-200/80 dark:border-dark-border text-[11px] shadow-2xs"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 dark:border-white/20 shrink-0"
                      style={{ backgroundColor: hexValue }}
                    />
                    <span className="text-slate-600 dark:text-slate-400 capitalize">
                      {tokenName.replace(/_/g, ' ')}:
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold">
                      {hexValue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ACF Fields Schema Breakdown */}
          {fields.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold mb-2">
                <Database className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                <span>ACF Field Group Structure</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {fields.map((field, idx) => (
                  <div
                    key={field.name || idx}
                    className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-dark-card border border-slate-200/70 dark:border-dark-border"
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {field.label || field.name}
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.2 rounded-md bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300 border border-brand-200 dark:border-brand-500/25 shrink-0 uppercase">
                        {field.type || 'text'}
                      </span>
                    </div>

                    <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      field: <span className="text-slate-700 dark:text-slate-300">{field.name}</span>
                    </p>

                    {field.instructions && (
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 italic">
                        "{field.instructions}"
                      </p>
                    )}

                    {field.visual_description && (
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {field.visual_description}
                      </p>
                    )}

                    {/* Sub-fields for Repeater types */}
                    {field.sub_fields && field.sub_fields.length > 0 && (
                      <div className="mt-2 pt-1.5 border-t border-slate-200 dark:border-dark-border/60 space-y-1">
                        <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500">
                          Sub-fields ({field.sub_fields.length})
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {field.sub_fields.map((sub, sIdx) => (
                            <span
                              key={sub.name || sIdx}
                              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300"
                            >
                              {sub.name} <span className="text-slate-400 text-[8px]">({sub.type})</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Responsive Design Notes */}
          {responsive_notes && (
            <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 flex items-start gap-2.5">
              <Smartphone className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[11px] font-bold text-amber-900 dark:text-amber-300">
                  Responsive & Viewport Specs
                </span>
                <p className="text-[11px] text-amber-800 dark:text-amber-300/90 mt-0.5">
                  {responsive_notes}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
