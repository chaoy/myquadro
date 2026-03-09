import type { QuadroModel } from './types';

const MODEL_VERSION = '1.0.0';

export function createEmptyModel(name = 'Untitled'): QuadroModel {
  const now = new Date().toISOString();
  return {
    name,
    connectors: {},
    tubes: {},
    panels: {},
    metadata: {
      createdAt: now,
      modifiedAt: now,
      version: MODEL_VERSION,
    },
  };
}

export function serializeModel(model: QuadroModel): string {
  return JSON.stringify(model, null, 2);
}

export function deserializeModel(json: string): QuadroModel {
  const parsed = JSON.parse(json) as QuadroModel;
  // Basic validation
  if (!parsed.connectors || !parsed.tubes || !parsed.panels) {
    throw new Error('Invalid model format');
  }
  return parsed;
}

export function downloadModel(model: QuadroModel) {
  const json = serializeModel(model);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${model.name || 'quadro-model'}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function loadModelFromFile(): Promise<QuadroModel> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const model = deserializeModel(reader.result as string);
          resolve(model);
        } catch (e) {
          reject(e);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
