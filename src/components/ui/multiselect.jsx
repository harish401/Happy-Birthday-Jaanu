// components/ui/multi-select.jsx
import React from 'react';
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X } from 'lucide-react';

const MultiSelect = ({ options, selected, onChange, placeholder, disabled }) => {
  const toggleOption = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter(item => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button 
          variant="outline" 
          className="w-full justify-start"
          disabled={disabled}
        >
          {selected.length > 0 ? (
            <div className="flex flex-wrap gap-1 max-w-full">
              {selected.map(value => {
                const option = options.find(opt => opt.value === value);
                return (
                  <Badge 
                    key={value} 
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {option?.label || value}
                    <X 
                      size={14} 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleOption(value);
                      }}
                      className="cursor-pointer"
                    />
                  </Badge>
                );
              })}
            </div>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-full max-w-sm" align="start">
        <Command>
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty>No results found</CommandEmpty>
            <CommandGroup>
              {options.map(option => (
                <CommandItem
                  key={option.value}
                  onSelect={() => toggleOption(option.value)}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 flex items-center justify-center border rounded-sm ${
                      selected.includes(option.value) 
                        ? 'bg-primary border-primary' 
                        : 'border-gray-300'
                    }`}>
                      {selected.includes(option.value) && (
                        <Check size={12} className="text-white" />
                      )}
                    </div>
                    <span>{option.label}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default MultiSelect;