import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { auth, storage } from "../firebase.js";

const MAX_SOURCE_SIZE = 10 * 1024 * 1024;
const MAX_COMPRESSED_SIZE = 2 * 1024 * 1024;
const MAX_DIMENSION = 1600;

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

function compressImage(image) {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Image processing is unavailable in this browser.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not compress an image. Please try another file."));
          return;
        }
        if (blob.size > MAX_COMPRESSED_SIZE) {
          reject(new Error("An image is still too large after compression (maximum 2 MB)."));
          return;
        }
        resolve(blob);
      },
      "image/webp",
      0.84,
    );
  });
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

export async function uploadProductImages(imageDataUrls, userId) {
  if (imageDataUrls.length !== 3) {
    throw new Error("Exactly three product images are required.");
  }
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    throw new Error("Sign in again before uploading product images.");
  }

  const uploadedRefs = [];
  try {
    const results = await Promise.allSettled(
      imageDataUrls.map(async (imageDataUrl) => {
        const response = await fetch(imageDataUrl);
        if (!response.ok) throw new Error("Could not read a prepared product image.");
        const blob = await response.blob();
        if (!["image/webp", "image/jpeg", "image/png"].includes(blob.type)) {
          throw new Error("A prepared product image has an unsupported format.");
        }

        const imageRef = ref(storage, `product-images/${userId}/${crypto.randomUUID()}`);
        const snapshot = await uploadBytes(imageRef, blob, { contentType: blob.type });
        uploadedRefs.push(snapshot.ref);
        return getDownloadURL(snapshot.ref);
      }),
    );
    const failedResult = results.find((result) => result.status === "rejected");
    if (failedResult) throw failedResult.reason;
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
