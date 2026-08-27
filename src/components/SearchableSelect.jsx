import React, { useState, useRef, useEffect } from "react";

export function SearchableSelect({ id, options = [], value, onChange, placeholder = "Select..." }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || "");
  const dropdownRef = useRef(null);

  // Keep internal text synced when external value state updates
  useEffect(() => {
    setSearchTerm(value || "");
  }, [value]);

  // Close dropdown on outside click & revert incomplete searches
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm(value || "");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value]);

  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchTerm(val);
    setIsOpen(true);
    if (val === "") {
      onChange("");
    }
  };

  const handleSelect = (selectedVal) => {
    onChange(selectedVal);
    setSearchTerm(selectedVal);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Direct Search Input Field */}
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          className="border rounded-md h-7 px-2 pr-6 bg-background text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary w-full"
          placeholder={placeholder}
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          autoComplete="off"
        />
        <span className="absolute right-2 text-[10px] text-gray-400 pointer-events-none">
          ▼
        </span>
      </div>

      {/* Floating Dropdown List */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-md max-h-48 overflow-y-auto">
          <div
            onClick={() => handleSelect("")}
            className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-muted ${
              !value ? "font-semibold bg-muted/50" : ""
            }`}
          >
            {placeholder}
          </div>

          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, idx) => (
              <div
                key={idx}
                onClick={() => handleSelect(option)}
                className={`px-3 py-1.5 text-xs cursor-pointer hover:bg-muted ${
                  value === option ? "font-semibold bg-muted/50 text-primary" : ""
                }`}
              >
                {option}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-xs text-muted-foreground text-center">
              No match found
            </div>
          )}
        </div>
      )}
    </div>
  );
}