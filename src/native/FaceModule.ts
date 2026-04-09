import { NativeModules, Platform } from 'react-native';

import { DetectedFace } from '../types/DetectedFace';

export interface DetectedFaceWithEmbedding extends DetectedFace {
  embedding: number[];
}

type NativeFaceModuleShape = {
  detectFaces: (imageUri: string) => Promise<DetectedFace[]>;
  createEmbedding: (
    imageUri: string,
    x: number,
    y: number,
    width: number,
    height: number
  ) => Promise<number[]>;
  detectAndCreateEmbeddings: (imageUri: string) => Promise<DetectedFaceWithEmbedding[]>;
};

const NativeFaceModule = NativeModules.FaceModule as NativeFaceModuleShape | undefined;

export function isFaceModuleAvailable(): boolean {
  return Platform.OS === 'android' && Boolean(NativeFaceModule);
}

function ensureAvailability(): NativeFaceModuleShape {
  if (Platform.OS !== 'android') {
    throw new Error('FACE_MODULE_ANDROID_ONLY');
  }

  if (!NativeFaceModule) {
    throw new Error('FACE_MODULE_UNAVAILABLE');
  }

  return NativeFaceModule;
}

export async function detectFaces(imageUri: string): Promise<DetectedFace[]> {
  try {
    return await ensureAvailability().detectFaces(imageUri);
  } catch (error) {
    console.error('[FaceModule] detectFaces error:', error);
    throw error;
  }
}

export async function createEmbedding(
  imageUri: string,
  faceBox: { x: number; y: number; width: number; height: number }
): Promise<number[]> {
  try {
    return await ensureAvailability().createEmbedding(
      imageUri,
      faceBox.x,
      faceBox.y,
      faceBox.width,
      faceBox.height
    );
  } catch (error) {
    console.error('[FaceModule] createEmbedding error:', error);
    throw error;
  }
}

export async function detectAndCreateEmbeddings(
  imageUri: string
): Promise<DetectedFaceWithEmbedding[]> {
  try {
    return await ensureAvailability().detectAndCreateEmbeddings(imageUri);
  } catch (error) {
    console.error('[FaceModule] detectAndCreateEmbeddings error:', error);
    throw error;
  }
}
