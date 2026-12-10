export const compressImage = (file, maxSize = 1280, quality = 0.8) =>
    new Promise((resolve) => {
        if (!file || !file.type.startsWith('image/') || file.type === 'image/gif') {
            return resolve(file)
        }

        const img = new Image()
        const url = URL.createObjectURL(file)

        img.onload = () => {
            URL.revokeObjectURL(url)

            const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
            const canvas = document.createElement('canvas')
            canvas.width = Math.round(img.width * scale)
            canvas.height = Math.round(img.height * scale)

            const ctx = canvas.getContext('2d')
            ctx.fillStyle = '#ffffff' // transparent PNG ko kalo hote dey na
            ctx.fillRect(0, 0, canvas.width, canvas.height)
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

            canvas.toBlob(
                (blob) => {
                    if (!blob || blob.size >= file.size) return resolve(file)
                    const isPng = file.type === 'image/png';
                    const mimeType = isPng ? 'image/png' : 'image/jpeg';
                    const fileExt = isPng ? '.png' : '.jpg';
                    const fileName = file.name.replace(/\.[^.]+$/, '') + fileExt;
                    resolve(new File([blob], fileName, { type: mimeType }));
                },
                isPng ? 'image/png' : 'image/jpeg',
                isPng ? 1 : quality
            )
        }

        img.onerror = () => {
            URL.revokeObjectURL(url)
            resolve(file)
        }

        img.src = url
    })