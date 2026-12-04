
/**
 * Calculates the checksum of a file using the specified cryptographic algorithm.
 * 
 * @param file - The Blob object representing the file to calculate checksum for
 * @param algorithm - The cryptographic algorithm identifier (e.g., 'SHA-256', 'SHA-1', 'MD5')
 * @returns A Promise that resolves to the hexadecimal string representation of the checksum
 * 
 * @example
 * ```typescript
 * const file = new Blob(['hello world'], { type: 'text/plain' });
 * const hash = await checksum(file, 'SHA-256');
 * console.log(hash); // outputs the SHA-256 hash as hex string
 * ```
 */
export async function checksum(file: Blob, algorithm: AlgorithmIdentifier): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  return await hashBuffer(algorithm, arrayBuffer);
}

/**
 * Calculates the checksum of a string using the specified cryptographic algorithm.
 * 
 * @param string - The string to calculate checksum for
 * @param algorithm - The cryptographic algorithm identifier (e.g., 'SHA-256', 'SHA-1', 'MD5')
 * @returns A Promise that resolves to the hexadecimal string representation of the checksum
 */
export async function hashString(string: string, algorithm: AlgorithmIdentifier): Promise<string> {
    const utf8 = new TextEncoder().encode(string);
    return await hashBuffer(algorithm, utf8);
}

/**
 * Calculates the checksum of a file using the specified cryptographic algorithm.
 * 
 * @param arrayBuffer - an object containing the data to be digested
 * @param algorithm - The cryptographic algorithm identifier (e.g., 'SHA-256', 'SHA-1', 'MD5')
 * @returns A Promise that resolves to the hexadecimal string representation of the checksum
 */
async function hashBuffer(algorithm: AlgorithmIdentifier, arrayBuffer: BufferSource) {
    const hashBuffer = await crypto.subtle.digest(algorithm, arrayBuffer); // hash the message
    const hashArray = Array.from(new Uint8Array(hashBuffer)); // convert buffer to byte array
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}
