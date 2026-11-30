import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Search, Check, ChevronDown, Plane, Globe, X } from 'lucide-react';
import { searchAirports } from '../data/airports';

export default function AirportSearch({
  label,
  id,
  selectedAirport,
  value,
  onSelectAirport,
  onChange,
  excludeCode,
  placeholder = 'Search by city, airport or code...',
  iconColor = 'text-electric-400'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const activeAirport = selectedAirport || value;
  const triggerSelect = onSelectAirport || onChange || (() => {});

  // Compute suggestions based on query and excludeCode
  const suggestions = searchAirports(query, excludeCode, 10);

  // Reset highlight index when suggestions change
  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, isOpen]);

  // Handle outside clicks to close the dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, suggestions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % Math.max(1, suggestions.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (suggestions[highlightedIndex]) {
        handleSelect(suggestions[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSelect = (airport) => {
    triggerSelect(airport);
    setQuery('');
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setQuery('');
    setIsOpen(true);
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div className="relative space-y-2" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="block text-sm font-semibold text-slate-200">
            {label}
          </label>
          {activeAirport?.isModelSupported ? (
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-tealAccent-500/10 text-tealAccent-400 border border-tealAccent-500/30 flex items-center space-x-1">
              <span className="w-1.5 h-1.5 rounded-full bg-tealAccent-400 animate-pulse" />
              <span>ML Model Hub</span>
            </span>
          ) : (
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-aviation-800 text-slate-400 border border-aviation-700 flex items-center space-x-1">
              <Globe className="w-2.5 h-2.5 text-slate-400" />
              <span>Global Corridor</span>
            </span>
          )}
        </div>
      )}

      {/* Input / Display Field */}
      <div
        onClick={() => {
          setIsOpen(true);
          if (inputRef.current) inputRef.current.focus();
        }}
        className={`relative flex items-center min-h-[58px] px-4 py-2.5 rounded-xl bg-aviation-900 border transition-all cursor-pointer ${
          isOpen
            ? 'border-electric-400 ring-2 ring-electric-400/20 shadow-glow-blue'
            : 'border-aviation-700/80 hover:border-slate-500'
        }`}
      >
        <MapPin className={`w-5 h-5 ${iconColor} flex-shrink-0 mr-3`} />

        <div className="flex-grow min-w-0">
          {isOpen ? (
            <input
              ref={inputRef}
              id={id}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={activeAirport ? `${activeAirport.city} (${activeAirport.code}) - Type to search...` : placeholder}
              className="w-full bg-transparent text-white text-sm placeholder-slate-500 focus:outline-none"
              autoComplete="off"
            />
          ) : activeAirport ? (
            <div className="flex items-center justify-between pr-2">
              <div className="truncate">
                <div className="flex items-center space-x-2">
                  <span className="text-base font-bold text-white tracking-wide">
                    {activeAirport.city}
                  </span>
                  <span className="text-sm">{activeAirport.flag}</span>
                  <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-electric-500/20 text-electric-400 border border-electric-500/30">
                    {activeAirport.code}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {activeAirport.name}, {activeAirport.country}
                </div>
              </div>
            </div>
          ) : (
            <span className="text-sm text-slate-500">{placeholder}</span>
          )}
        </div>

        {/* Clear or Dropdown Chevron */}
        <div className="flex items-center space-x-1.5 ml-2">
          {isOpen && query && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-aviation-800 transition-colors"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-electric-400' : ''
            }`}
          />
        </div>
      </div>

      {/* Autocomplete Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 z-[60] rounded-xl bg-aviation-900 border border-aviation-700 shadow-2xl backdrop-blur-xl overflow-hidden animate-fadeIn">
          {/* Header Bar inside dropdown */}
          <div className="px-3.5 py-2 border-b border-aviation-800/90 flex items-center justify-between text-[11px] text-slate-400 bg-aviation-950/70">
            <span className="font-mono">
              {suggestions.length} Worldwide Airports Found
            </span>
            <span className="text-slate-500 text-[10px]">Use ↑↓ to navigate, Enter to select</span>
          </div>

          <div className="max-h-64 overflow-y-auto divide-y divide-aviation-800/50">
            {suggestions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No matching airports found for "{query}". Try city name, country or 3-letter IATA code.
              </div>
            ) : (
              suggestions.map((airport, index) => {
                const isSelected = selectedAirport?.code === airport.code;
                const isHighlighted = highlightedIndex === index;

                return (
                  <div
                    key={airport.code}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => handleSelect(airport)}
                    className={`px-4 py-3 cursor-pointer flex items-center justify-between transition-colors ${
                      isHighlighted
                        ? 'bg-aviation-800 text-white'
                        : isSelected
                        ? 'bg-aviation-850/80 text-white'
                        : 'text-slate-200 hover:bg-aviation-850'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0 pr-3">
                      <span className="text-xl flex-shrink-0">{airport.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-semibold text-white truncate">
                            {airport.city}
                          </span>
                          <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-electric-500/20 text-electric-400 border border-electric-500/30">
                            {airport.code}
                          </span>
                          {airport.isModelSupported && (
                            <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-tealAccent-500/20 text-tealAccent-300">
                              ML Model Hub
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 truncate mt-0.5">
                          {airport.name} • {airport.country}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-shrink-0">
                      {isSelected && (
                        <Check className="w-4 h-4 text-tealAccent-400" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
