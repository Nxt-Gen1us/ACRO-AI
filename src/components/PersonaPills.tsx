import { useState } from "react";

const personas = ["STARTUP", "FAANG", "MNC", "BANK", "CONSULTING"] as const;
type Persona = typeof personas[number];

interface PersonaPillsProps {
  selected: Persona | null;
  onSelect: (persona: Persona) => void;
}

const PersonaPills = ({ selected, onSelect }: PersonaPillsProps) => {
  return (
    <div className="flex flex-wrap gap-3">
      {personas.map((persona) => {
        const isSelected = selected === persona;
        return (
          <button
            key={persona}
            onClick={() => onSelect(persona)}
            className={`
              label-caps px-5 py-2.5 border text-sm tracking-widest
              transition-colors duration-150 cursor-pointer
              ${isSelected
                ? "border-primary text-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground"
              }
            `}
          >
            {persona}
          </button>
        );
      })}
    </div>
  );
};

export default PersonaPills;
