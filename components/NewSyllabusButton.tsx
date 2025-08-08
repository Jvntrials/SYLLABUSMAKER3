
import React from 'react';
import { NewFileIcon } from './icons';

interface NewSyllabusButtonProps {
    onNewSyllabus: () => void;
}

export const NewSyllabusButton: React.FC<NewSyllabusButtonProps> = ({ onNewSyllabus }) => {
    return (
        <button
            onClick={onNewSyllabus}
            className="flex items-center gap-2 bg-red-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
            title="Clear current data and start a new syllabus"
        >
            <NewFileIcon />
            New Syllabus
        </button>
    );
};
