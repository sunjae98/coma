import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React from "react";
import { Language } from "../types";

interface LanguageSelectorProps {
  selectedLanguage: string;
  onLanguageChange: (language: string) => void;
}

const languages: Language[] = [
  { id: "python", name: "Python", extension: ".py", icon: "🐍" },
  { id: "java", name: "Java", extension: ".java", icon: "☕" },
  { id: "cpp", name: "C++", extension: ".cpp", icon: "⚡" },
  { id: "javascript", name: "JavaScript", extension: ".js", icon: "🟨" },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
}) => {
  return (
    <Select value={selectedLanguage} onValueChange={onLanguageChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="언어 선택" />
      </SelectTrigger>
      <SelectContent>
        {languages.map((language) => (
          <SelectItem key={language.id} value={language.id}>
            <span className="mr-2">{language.icon}</span>
            {language.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
