import React from 'react';
import { Button } from "@/components/ui/button";
import { Bot, X } from 'lucide-react';
import { cn } from "@/lib/utils";

export default function ChatTrigger({ onClick, isOpen }) {
  return (
    <Button
      onClick={onClick}
      aria-label={isOpen ? "Close chat" : "Open chat"}
      className={cn(
        // Bottom-left on mobile, clear of the add-to-cart buttons and the bottom navigation
        "fixed z-40 bottom-20 left-4 w-12 h-12 lg:bottom-5 lg:left-auto lg:right-5 lg:w-14 lg:h-14 rounded-full shadow-lg transition-all duration-300",
        "bg-gradient-to-r from-green-500 to-green-600 text-white hover:scale-105",
        isOpen && "bg-gradient-to-r from-orange-500 to-orange-600"
      )}
    >
      {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-6 h-6" />}
    </Button>
  );
}