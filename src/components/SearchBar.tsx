
import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useNotesStore } from '@/store/useNotesStore';

const SearchBar = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { searchQuery, setSearchQuery } = useNotesStore();

  const handleClear = () => {
    setSearchQuery('');
    setIsExpanded(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2">
        <div className={`relative transition-all duration-300 ${
          isExpanded ? 'flex-1' : 'w-10'
        }`}>
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            onBlur={() => !searchQuery && setIsExpanded(false)}
            className={`pl-10 transition-all duration-300 ${
              isExpanded ? 'w-full opacity-100' : 'w-10 opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto md:w-full'
            }`}
          />
        </div>
        
        {!isExpanded && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(true)}
            className="md:hidden"
          >
            <Search className="h-4 w-4" />
          </Button>
        )}
        
        {searchQuery && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
