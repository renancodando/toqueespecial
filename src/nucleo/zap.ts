export const linkDoZap = (numero: string, texto: string) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`

// RNCWEB · toda prévia fala com o WhatsApp pelo mesmo caminho. Trocar o jeito aqui troca nas trinta e cinco
export const juntar = (...blocos: (string | false | undefined)[]) => blocos.filter(Boolean).join('\n\n')
