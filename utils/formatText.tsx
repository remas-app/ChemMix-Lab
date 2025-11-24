
import React from 'react';

export const formatTextWithParagraphsAndLists = (text: string | undefined): React.ReactNode => {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let currentList: string[] | null = null;
  let keyCounter = 0;

  const flushList = () => {
    if (currentList && currentList.length > 0) {
      elements.push(
        <ul key={`ul-${keyCounter++}`} className="list-disc list-inside ml-4 space-y-1">
          {currentList.map((item, index) => (
            <li key={`li-${keyCounter++}-${index}`}>{item}</li>
          ))}
        </ul>
      );
      currentList = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('* ') || line.startsWith('- ')) {
      // It's a list item
      if (!currentList) {
        currentList = [];
      }
      currentList.push(line.substring(2).trim());
    } else {
      // Not a list item, flush any existing list
      flushList();

      if (line === '') {
        // Treat as a paragraph break if the previous element was also not an empty line
        // This ensures multiple empty lines don't create multiple <p></p>
        if (elements.length > 0 && typeof elements[elements.length - 1] !== 'string') {
          // If the last element wasn't a raw string (i.e., it was a JSX element), add an empty paragraph for spacing
          // elements.push(<p key={`empty-p-${keyCounter++}`} className="mb-2 last:mb-0"></p>);
          // Actually, Tailwind's default p styling (mb-2) often handles this,
          // so explicit empty <p> might create too much space. We'll rely on the natural flow.
        }
      } else {
        // It's a paragraph
        elements.push(<p key={`p-${keyCounter++}`} className="mb-2 last:mb-0">{line}</p>);
      }
    }
  }
  flushList(); // Flush any remaining list at the end

  return <>{elements}</>;
};
