import { IMerkleTreeLeaf } from '@/types';
import { AlertCircle, FileText, Upload } from 'lucide-react';
import { useState } from 'react';

export const FileUploader: React.FC<{
    onDataLoad: (data: IMerkleTreeLeaf[]) => void;
    error: string | null;
    disabled: boolean;
}> = ({ onDataLoad, error, disabled }) => {
    const [dragActive, setDragActive] = useState(false);
    const [jsonInput, setJsonInput] = useState('');

    const [inputMode, setInputMode] = useState<'file' | 'text'>('file');
    const [validationError, setValidationError] = useState<string | null>(null);

    const validateAndParseData = (jsonString: string): { data: IMerkleTreeLeaf[] | null; error: string | null } => {
        try {
            if (!jsonString.trim()) {
                return { data: null, error: 'Input cannot be empty' };
            }

            const data = JSON.parse(jsonString);

            if (!Array.isArray(data)) {
                return { data: null, error: 'Data must be an array' };
            }

            if (data.length === 0) {
                return { data: null, error: 'Array cannot be empty' };
            }

            for (let i = 0; i < data.length; i++) {
                const item = data[i];
                if (!item || typeof item !== 'object') {
                    return { data: null, error: `Item at index ${i} must be an object` };
                }

                if (!item.address || !item.amount) {
                    return { data: null, error: `Item at index ${i} must have both address and amount fields` };
                }

                if (typeof item.address !== 'string' || typeof item.amount !== 'string') {
                    return { data: null, error: `Item at index ${i}: address and amount must be strings` };
                }

                if (!item.address.startsWith('0x')) {
                    return { data: null, error: `Item at index ${i}: address must start with 0x` };
                }

                if (item.address.length !== 42) {
                    return {
                        data: null,
                        error: `Item at index ${i}: address must be 42 characters long (including 0x)`,
                    };
                }

                if (!/^[0-9]+$/.test(item.amount)) {
                    return { data: null, error: `Item at index ${i}: amount must be a numeric string` };
                }
            }

            return { data, error: null };
        } catch (err) {
            if (err instanceof SyntaxError) {
                return { data: null, error: 'Invalid JSON format' };
            }
            return { data: null, error: err instanceof Error ? err.message : 'Unknown error occurred' };
        }
    };

    const handleFile = (file: File) => {
        if (disabled) return;

        setValidationError(null);
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            const result = validateAndParseData(content);

            if (result.data) {
                onDataLoad(result.data);
            } else {
                setValidationError(result.error);
            }
        };
        reader.readAsText(file);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (disabled) return;

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (disabled || !e.target.files || !e.target.files[0]) return;
        handleFile(e.target.files[0]);
    };

    const handleTextSubmit = () => {
        if (disabled || !jsonInput.trim()) return;

        setValidationError(null);
        const result = validateAndParseData(jsonInput);
        if (result.data) {
            onDataLoad(result.data);
        } else {
            setValidationError(result.error);
        }
    };

    if (disabled) {
        return (
            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <div className="text-center text-gray-400">
                    <FileText className="mx-auto h-8 w-8 mb-2" />
                    <p>Input locked while processing</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-center space-x-2">
                <button
                    onClick={() => setInputMode('file')}
                    className={`cursor-pointer px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        inputMode === 'file' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    <Upload className="inline h-4 w-4 mr-1" />
                    File Upload
                </button>
                <button
                    onClick={() => setInputMode('text')}
                    className={`cursor-pointer px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        inputMode === 'text' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                >
                    <FileText className="inline h-4 w-4 mr-1" />
                    Text Input
                </button>
            </div>

            {inputMode === 'file' ? (
                <div
                    className={`relative border-2 border-dashed rounded-lg p-6 transition-colors cursor-pointer ${
                        dragActive ? 'border-blue-400 bg-blue-50/10' : 'border-gray-600 hover:border-gray-500'
                    }`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="text-center">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-300">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">JSON files only</p>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    <textarea
                        value={jsonInput}
                        onChange={(e) => setJsonInput(e.target.value)}
                        placeholder="Paste your JSON data here..."
                        className="w-full h-32 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                    <button
                        onClick={handleTextSubmit}
                        disabled={!jsonInput.trim()}
                        className="cursor-pointer w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        Process JSON
                    </button>
                </div>
            )}

            {(error || validationError) && (
                <div className="flex items-center space-x-2 p-3 bg-red-900/20 border border-red-800 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                    <span className="text-red-300 text-sm">{error || validationError}</span>
                </div>
            )}
        </div>
    );
};
