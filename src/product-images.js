import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { auth, storage } from "../firebase.js";

const MAX_SOURCE_SIZE = 10 * 1024 * 1024;
const MAX_COMPRESSED_SIZE = 1024 * 1024;
const MAX_DIMENSION = 1280;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`${file.name} could not be decoded as an image.`));
    };
    image.src = objectUrl;
  });
}

function readAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not prepare an image preview."));
    reader.readAsDataURL(blob);
  });
}

async function compressImage(image) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image processing is unavailable in this browser.");
  let scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
  );

  for (const quality of [0.78, 0.72, 0.66, 0.6]) {
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (!result) {
            reject(new Error("Could not compress an image. Please try another file."));
            return;
          }
          resolve(result);
        },
        "image/webp",
        quality,
      );
    });

    if (blob.size <= MAX_COMPRESSED_SIZE) return blob;
    scale *= 0.85;
  }

  throw new Error("An image is still too large after compression (maximum 1 MB).");
}

export async function prepareProductImageFiles(files, existingCount) {
  if (existingCount + files.length > 3) {
    throw new Error("A product must have exactly three images. Remove an image before choosing more.");
  }

  const prepared = [];
  for (const file of files) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      throw new Error(`${file.name} is not a supported image. Choose a JPEG, PNG, or WebP file.`);
    }
    if (file.size > MAX_SOURCE_SIZE) {
      throw new Error(`${file.name} is larger than the 10 MB upload limit.`);
    }

    const image = await loadImage(file);
    const shortSide = Math.min(image.naturalWidth, image.naturalHeight);
    const longSide = Math.max(image.naturalWidth, image.naturalHeight);
    if (longSide < 1024 || shortSide < 768) {
      throw new Error(`${file.name} must be at least 1024 × 768 pixels (either orientation).`);
    }

    prepared.push(await readAsDataUrl(await compressImage(image)));
  }
  return prepared;
}

export async function uploadProductImages(imageDataUrls, userId, onProgress = () => {}) {
  if (imageDataUrls.length !== 3) {
    throw new Error("Exactly three product images are required.");
  }
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    throw new Error("Sign in again before uploading product images.");
  }

  const uploadedRefs = [];
  try {
    const blobs = await Promise.all(
      imageDataUrls.map(async (imageDataUrl) => {
        const response = await fetch(imageDataUrl);
        if (!response.ok) throw new Error("Could not read a prepared product image.");
        const blob = await response.blob();
        if (!["image/webp", "image/jpeg", "image/png"].includes(blob.type)) {
          throw new Error("A prepared product image has an unsupported format.");
        }
        return blob;
      }),
    );
    const totalBytes = blobs.reduce((total, blob) => total + blob.size, 0);
    const transferredBytes = blobs.map(() => 0);

    const results = await Promise.allSettled(
      blobs.map(async (blob, index) => {
        const imageRef = ref(storage, `product-images/${userId}/${crypto.randomUUID()}`);
        const uploadedRef = await new Promise((resolve, reject) => {
          const task = uploadBytesResumable(imageRef, blob, {
            contentType: blob.type,
          });
          task.on(
            "state_changed",
            (snapshot) => {
              transferredBytes[index] = snapshot.bytesTransferred;
              const progress = Math.round(
                (transferredBytes.reduce((total, bytes) => total + bytes, 0) /
                  totalBytes) *
                  100,
              );
              onProgress(progress);
            },
            reject,
            () => resolve(task.snapshot.ref),
          );
        });
        uploadedRefs.push(uploadedRef);
        return getDownloadURL(uploadedRef);
      }),
    );
    const failedResult = results.find((result) => result.status === "rejected");
    if (failedResult) throw failedResult.reason;
    onProgress(100);
    return results.map((result) => result.value);
  } catch (error) {
    const cleanupResults = await Promise.allSettled(uploadedRefs.map(deleteObject));
    cleanupResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Could not remove a partially uploaded product image:", result.reason);
      }
    });
    throw error;
  }
}
