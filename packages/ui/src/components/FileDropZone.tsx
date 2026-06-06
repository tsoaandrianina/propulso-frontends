import {
  IconCloudCheck,
  IconFile,
  IconUpload,
  IconX,
} from "@tabler/icons-react";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { useDropzone } from "react-dropzone";

interface MediaFile {
  id: number | null;
  fileName: string;
  originalFileName: string;
  filePath: string;
  fileSize: number;
  fileType: "IMAGE" | "PDF" | "VIDEO";
  uploadedAt: string;
}

type Uploadable = File | MediaFile | string;

type CurrentFiles = Uploadable | Uploadable[] | null;

// Type guard to check if it's a MediaFile
const isMediaFile = (file: File | MediaFile): file is MediaFile => {
  return "filePath" in file && "originalFileName" in file;
};

// Single File Upload Component
interface SingleFileDropZoneProps {
  onFileSelect: (file: File | null) => void;
  accept: string;
  currentFile?: Uploadable | null;
  placeholder: string;
  icon: React.ReactNode;
}

export function SingleFileDropZone({
  onFileSelect,
  accept,
  currentFile,
  placeholder,
  icon,
}: SingleFileDropZoneProps) {
  const getFileName = (file: Uploadable) => {
    if (file instanceof File) {
      return file.name;
    }
    if (typeof file === "object" && isMediaFile(file)) {
      return file.originalFileName;
    }
    if (typeof file === "string") {
      return file.substring(file.lastIndexOf("/") + 1);
    }
    return "Fichier inconnu";
  };

  const getFileSize = (file: Uploadable) => {
    if (file instanceof File) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      return `${sizeInMB} MB`;
    }
    if (typeof file === "object" && isMediaFile(file)) {
      const sizeInMB = (file.fileSize / (1024 * 1024)).toFixed(2);
      return `${sizeInMB} MB`;
    }
    return "";
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onFileSelect(null);
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept:
        accept === "video/*"
          ? { "video/*": [] }
          : accept === "image/*"
            ? { "image/*": [] }
            : { "application/pdf": [".pdf"] },
      multiple: false,
      maxFiles: 1,
      onDrop: (acceptedFiles: File[]) => {
        const firstFile = acceptedFiles[0];
        if (firstFile) {
          onFileSelect(firstFile);
        }
      },
    });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-4 cursor-pointer transition-colors outline-none flex flex-col space-y-3",
          isDragActive && !isDragReject
            ? "border-primary bg-primary/5"
            : isDragReject
              ? "border-destructive bg-destructive/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50",
          currentFile && "border-solid border-muted-foreground/50 bg-muted/30"
        )}>
        <input {...getInputProps()} />

        {/* Contenu */}
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {currentFile ? (
            <div
              className="flex items-center space-x-3 p-2 bg-background/50 rounded border"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex-shrink-0">
                {icon || <IconFile className="h-5 w-5 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <p
                    className="text-sm font-medium truncate"
                    title={getFileName(currentFile)}>
                    {getFileName(currentFile)}
                  </p>
                  {typeof currentFile === "object" &&
                    isMediaFile(currentFile) && (
                      <IconCloudCheck
                        size={16}
                        className="text-green-600 text-sm flex-shrink-0"
                      />
                    )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {getFileSize(currentFile)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-destructive hover:text-destructive-foreground flex-shrink-0"
                onClick={(e) => handleRemoveFile(e)}>
                <IconX className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <div className="flex justify-center mb-2">
                <IconUpload
                  className={cn(
                    "h-8 w-8 transition-colors",
                    isDragActive && !isDragReject
                      ? "text-primary"
                      : isDragReject
                        ? "text-destructive"
                        : "text-muted-foreground"
                  )}
                />
              </div>
              <p className="text-sm font-medium">
                {isDragActive
                  ? isDragReject
                    ? "Type de fichier non supporté"
                    : "Déposez le fichier ici..."
                  : placeholder}
              </p>
            </div>
          )}
        </div>

        {/* Footer collé en bas comme MultipleFileDropZone */}
        <div className="text-center pt-2 border-t border-dashed border-muted-foreground/25">
          <p className="text-xs text-muted-foreground">
            {isDragActive
              ? "Déposez le fichier ici..."
              : "Cliquez ou glissez pour remplacer le fichier"}
          </p>
        </div>
      </div>
    </div>
  );
}

// Multiple Files Upload Component - FIXED
interface MultipleFileDropZoneProps {
  onFileSelect: (files: CurrentFiles) => void;
  accept: string;
  currentFiles?: CurrentFiles;
  placeholder: string;
  icon: React.ReactNode;
  maxFiles?: number;
}

export function MultipleFileDropZone({
  onFileSelect,
  accept,
  currentFiles = [],
  placeholder,
  icon,
  maxFiles,
}: MultipleFileDropZoneProps) {
  const files = Array.isArray(currentFiles) ? currentFiles : [];
  const hasFiles = files.length > 0;

  const getFileName = (file: File | MediaFile | string) => {
    if (file instanceof File) {
      return file.name;
    }
    if (typeof file === "object" && isMediaFile(file)) {
      return file.originalFileName;
    }
    if (typeof file === "string") {
      return file.substring(file.lastIndexOf("/") + 1);
    }
    return "Fichier inconnu";
  };

  const getFileSize = (file: File | MediaFile | string) => {
    if (file instanceof File) {
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      return `${sizeInMB} MB`;
    }
    if (typeof file === "object" && isMediaFile(file)) {
      const sizeInMB = (file.fileSize / (1024 * 1024)).toFixed(2);
      return `${sizeInMB} MB`;
    }
    return "";
  };

  const handleRemoveFile = (e: React.MouseEvent, index?: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (typeof index === "number") {
      const updatedFiles = files.filter((_, i) => i !== index);
      onFileSelect(updatedFiles.length > 0 ? updatedFiles : null);
    } else {
      // Remove all files
      onFileSelect(null);
    }
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      accept:
        accept === "video/*"
          ? { "video/*": [] }
          : accept === "image/*"
            ? { "image/*": [] }
            : { "application/pdf": [".pdf"] },
      multiple: true,
      maxFiles: maxFiles,
      onDrop: (acceptedFiles: File[]) => {
        // Get all current files from the prop, including both File and MediaFile
        const currentFilesArray = Array.isArray(currentFiles)
          ? currentFiles
          : [];

        // Combine existing files with newly dropped files
        const combinedFiles = [...currentFilesArray, ...acceptedFiles];

        // If maxFiles is set, slice the array to respect the limit
        const finalFiles = maxFiles
          ? combinedFiles.slice(0, maxFiles)
          : combinedFiles;

        // Pass the complete list of files (both MediaFile and new File objects) to the callback
        onFileSelect(finalFiles.length > 0 ? finalFiles : null);
      },
    });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-4 cursor-pointer transition-colors outline-none",
          isDragActive && !isDragReject
            ? "border-primary bg-primary/5"
            : isDragReject
              ? "border-destructive bg-destructive/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50",
          hasFiles && "border-solid border-muted-foreground/50 bg-muted/30"
        )}>
        <input {...getInputProps()} />

        <div className="flex flex-col space-y-3">
          {hasFiles ? (
            <>
              {/* Header avec bouton pour tout supprimer */}
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {files.length} fichier{files.length > 1 ? "s" : ""}{" "}
                  sélectionné{files.length > 1 ? "s" : ""}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 hover:bg-destructive hover:text-destructive-foreground"
                  onClick={(e) => handleRemoveFile(e)}>
                  <IconX className="h-4 w-4 mr-1" />
                  Tout supprimer
                </Button>
              </div>

              {/* Liste des fichiers */}
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {files.map((file, index) => {
                  // Safety check to ensure file exists
                  if (!file) {
                    return null;
                  }

                  const isUploaded =
                    typeof file === "object" && isMediaFile(file);

                  return (
                    <div
                      key={`file-${index}-${getFileName(file)}`}
                      className="flex items-center space-x-3 p-2 bg-background/50 rounded border"
                      onClick={(e) => e.stopPropagation()}>
                      <div className="flex-shrink-0">
                        {icon || (
                          <IconFile className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p
                            className="text-sm font-medium truncate"
                            title={getFileName(file)}>
                            {getFileName(file)}
                          </p>
                          {isUploaded && (
                            <IconCloudCheck
                              size={16}
                              className="text-green-600 text-sm flex-shrink-0"
                            />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {getFileSize(file)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 hover:bg-destructive hover:text-destructive-foreground flex-shrink-0"
                        onClick={(e) => handleRemoveFile(e, index)}>
                        <IconX className="h-3 w-3" />
                      </Button>
                    </div>
                  );
                })}
              </div>

              {/* Zone de drop pour ajouter plus de fichiers */}
              {!maxFiles || files.length < maxFiles ? (
                <div className="text-center pt-2 border-t border-dashed border-muted-foreground/25">
                  <p className="text-xs text-muted-foreground">
                    {isDragActive
                      ? "Déposez les fichiers ici pour les ajouter..."
                      : `Cliquez ou glissez pour ajouter ${maxFiles ? `(${maxFiles - files.length} restant${maxFiles - files.length > 1 ? "s" : ""})` : "plus de fichiers"}`}
                  </p>
                </div>
              ) : (
                <div className="text-center pt-2 border-t border-dashed border-muted-foreground/25">
                  <p className="text-xs text-muted-foreground">
                    Limite de {maxFiles} fichier{maxFiles > 1 ? "s" : ""}{" "}
                    atteinte
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="text-center">
              <div className="flex justify-center mb-2">
                <IconUpload
                  className={cn(
                    "h-8 w-8 transition-colors",
                    isDragActive && !isDragReject
                      ? "text-primary"
                      : isDragReject
                        ? "text-destructive"
                        : "text-muted-foreground"
                  )}
                />
              </div>
              <p className="text-sm font-medium">
                {isDragActive
                  ? isDragReject
                    ? "Type de fichier non supporté"
                    : "Déposez les fichiers ici..."
                  : placeholder}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {!isDragActive &&
                  "Cliquez pour sélectionner ou glissez les fichiers ici"}
              </p>
              {maxFiles && (
                <p className="text-xs text-muted-foreground mt-1">
                  Maximum {maxFiles} fichier{maxFiles > 1 ? "s" : ""}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Legacy wrapper component for backward compatibility
interface FileDropZoneProps {
  onFileSelect: (file: CurrentFiles | Uploadable) => void;
  accept: string;
  currentFile?: CurrentFiles | Uploadable;
  placeholder: string;
  icon: React.ReactNode;
  multiple?: boolean;
  maxFiles?: number;
}

export default function FileDropZone(props: FileDropZoneProps) {
  if (props.multiple) {
    return (
      <MultipleFileDropZone
        onFileSelect={props.onFileSelect as (files: CurrentFiles) => void}
        accept={props.accept}
        currentFiles={
          props.currentFile as
            | (File | MediaFile | string)[]
            | File[]
            | string[]
            | null
        }
        placeholder={props.placeholder}
        icon={props.icon}
        maxFiles={props.maxFiles}
      />
    );
  } else {
    return (
      <SingleFileDropZone
        onFileSelect={props.onFileSelect as (file: File | null) => void}
        accept={props.accept}
        currentFile={
          props.currentFile as
            | (File | MediaFile)
            | File
            | MediaFile
            | string
            | null
        }
        placeholder={props.placeholder}
        icon={props.icon}
      />
    );
  }
}
