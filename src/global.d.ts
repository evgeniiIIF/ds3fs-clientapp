interface Window {
    showSaveFilePicker?: (options?: SaveFilePickerOptions) => Promise<FileSystemFileHandle>;
}

interface SaveFilePickerOptions {
    suggestedName?: string;
    types?: Array<FilePickerAcceptType>;
    excludeAcceptAllOption?: boolean;
}

interface FilePickerAcceptType {
    description?: string;
    accept?: Record<string, string[]>;
}

interface FileSystemFileHandle {
    createWritable?: () => Promise<FileSystemWritableFileStream>;
}
