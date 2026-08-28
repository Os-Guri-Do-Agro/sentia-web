'use client'

import { colors } from '@/app/colors'
import { ChevronRight, Paperclip, X } from 'lucide-react'
import { ChangeEvent, FormEvent, useRef, useState } from 'react'
import Image from 'next/image'
import AppButton from '@/app/components/ui/appButton'
import { IconeSend } from '@/icons/icons'
import { useRouter } from 'next/navigation'
import { useCookies } from 'react-cookie'
import { privateHomePathForToken } from '@/app/service/auth'
import { nextClient } from '@/app/service/nextClient'
import { useRegistrarUsoPlataformaMount } from '@/app/service/registrarUsoPlataforma'
import { toast } from '@heroui/react'

const MAX_LEN = 1000
const MAX_FILES = 3
const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.jpg', '.jpeg', '.png'])
const ALLOWED_MIME_BY_EXTENSION: Record<string, readonly string[]> = {
    '.pdf': ['application/pdf'],
    '.jpg': ['image/jpeg', 'image/pjpeg'],
    '.jpeg': ['image/jpeg', 'image/pjpeg'],
    '.png': ['image/png', 'image/x-png'],
}
const GENERIC_MIME_TYPES = new Set(['', 'application/octet-stream', 'binary/octet-stream'])
const FILE_INPUT_ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png'
const INVALID_FILE_MESSAGE = 'Use PDF, JPG, JPEG ou PNG.'

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes}B`
    const kb = bytes / 1024
    if (kb < 1024) {
        return kb >= 100 ? `${Math.round(kb)}K` : `${kb.toFixed(kb < 10 ? 3 : 0)}K`
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

function getFileExtension(name: string): string {
    const dot = name.lastIndexOf('.')
    return dot >= 0 ? name.slice(dot).toLowerCase() : ''
}

function isMimeCompatible(ext: string, mime: string): boolean {
    if (GENERIC_MIME_TYPES.has(mime)) return true
    const allowedForExt = ALLOWED_MIME_BY_EXTENSION[ext]
    return allowedForExt?.includes(mime) ?? false
}

async function matchesFileSignature(file: File, ext: string): Promise<boolean> {
    const head = new Uint8Array(await file.slice(0, 8).arrayBuffer())

    if (ext === '.pdf') {
        return head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46
    }

    if (ext === '.png') {
        return head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47
    }

    if (ext === '.jpg' || ext === '.jpeg') {
        return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff
    }

    return false
}

async function validateAttachment(
    file: File,
): Promise<{ ok: true } | { ok: false; message: string }> {
    const ext = getFileExtension(file.name)

    if (!ALLOWED_EXTENSIONS.has(ext)) {
        return {
            ok: false,
            message: `"${file.name}" não é permitido. ${INVALID_FILE_MESSAGE}`,
        }
    }

    if (file.size > MAX_FILE_SIZE) {
        return {
            ok: false,
            message: `"${file.name}" excede o limite de 10 MB por arquivo.`,
        }
    }

    const mime = file.type.toLowerCase()
    if (!isMimeCompatible(ext, mime)) {
        return {
            ok: false,
            message: `"${file.name}" não é um arquivo válido. ${INVALID_FILE_MESSAGE}`,
        }
    }

    const signatureOk = await matchesFileSignature(file, ext)
    if (!signatureOk) {
        return {
            ok: false,
            message: `"${file.name}" não é um arquivo válido. ${INVALID_FILE_MESSAGE}`,
        }
    }

    return { ok: true }
}

export default function Support() {
    useRegistrarUsoPlataformaMount('SUPORTE')
    const router = useRouter()
    const [cookies] = useCookies(['token'])
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [message, setMessage] = useState('')
    const [attachments, setAttachments] = useState<File[]>([])
    const [modalOpen, setModalOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const len = message.length
    const canSend = message.trim().length > 0
    const canAttach = attachments.length < MAX_FILES

    function handleAttachClick() {
        if (!canAttach) {
            toast.danger(`Você pode anexar no máximo ${MAX_FILES} arquivos.`)
            return
        }
        fileInputRef.current?.click()
    }

    async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(e.target.files ?? [])
        e.target.value = ''

        if (!selected.length) return

        if (attachments.length >= MAX_FILES) {
            toast.danger(`Você pode anexar no máximo ${MAX_FILES} arquivos.`)
            return
        }

        const valid: File[] = []
        for (const file of selected) {
            const result = await validateAttachment(file)
            if (!result.ok) {
                toast.danger(result.message)
                continue
            }
            valid.push(file)
        }

        if (!valid.length) return

        const next = [...attachments]
        let limitReached = false

        for (const file of valid) {
            if (next.length >= MAX_FILES) {
                limitReached = true
                break
            }
            const duplicate = next.some(
                (existing) =>
                    existing.name === file.name &&
                    existing.size === file.size &&
                    existing.lastModified === file.lastModified,
            )
            if (!duplicate) next.push(file)
        }

        if (limitReached) {
            toast.danger(`Você pode anexar no máximo ${MAX_FILES} arquivos.`)
        }

        setAttachments(next)
    }

    function removeAttachment(index: number) {
        setAttachments((prev) => prev.filter((_, i) => i !== index))
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        if (!canSend || loading) return
        const trimmed = message.trim()
        setLoading(true)
        try {
            for (const file of attachments) {
                const result = await validateAttachment(file)
                if (!result.ok) {
                    toast.danger(result.message)
                    return
                }
            }

            const formData = new FormData()
            formData.append('mensagem', trimmed)
            attachments.forEach((file) => formData.append('arquivos', file))

            await nextClient<any>('/api/suporte', {
                method: 'POST',
                body: formData,
            })

            setMessage('')
            setAttachments([])
            setModalOpen(true)
        } catch (err) {
            toast.danger(err instanceof Error ? err.message : 'Não foi possível enviar o feedback.')
        } finally {
            setLoading(false)
        }
    }

    const onCloseModal = () => {
        setModalOpen(false)
        router.push(privateHomePathForToken(cookies.token))
    }

    return (
        <>
            {modalOpen ? (
                <div className="mx-auto flex h-full w-full max-w-[760px] items-center justify-center px-6 py-8 sm:px-10 sm:py-10">
                    <div className="w-full max-w-[360px] rounded-[6px] bg-white px-8 pb-9 pt-10 ">
                        <div className="mx-auto flex size-18 items-center justify-center rounded-full bg-[#F2F2F2]">
                            <IconeSend className="size-14 text-black" />
                        </div>
                        <h2 className="mt-2 text-center text-[32px] font-bold text-black">
                            Enviado!
                        </h2>
                        <p className="mb-4 text-center text-[20px] font-normal text-[#666666]">
                            Responderemos em até 24h :)
                        </p>
                        <AppButton text="Ok, entendi" onPress={onCloseModal} className="w-full" />
                    </div>
                </div>
            ) :
                <div className="relative h-full mx-auto flex justify-center max-w-[760px] flex-col rounded-2xl px-6 py-8 sm:px-10 sm:py-10">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
                        <div className="shrink-0">
                            <Image
                                src="/betaProfileMan3.png"
                                alt=""
                                width={56}
                                height={56}
                                className="h-14 w-14 object-contain"
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-[32px] font-semibold leading-tight text-black sm:text-[32px]">Suporte</h1>
                            <p className="text-[20px] leading-snug text-[#7E7D79] sm:text-[20px]" >
                                Entre em contato, responderemos prontamente!
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
                        <div className="relative">
                            <label htmlFor="suporte-mensagem" className="sr-only">
                                Mensagem
                            </label>
                            <textarea
                                id="suporte-mensagem"
                                name="mensagem"
                                value={message}
                                onChange={(e) => setMessage(e.target.value.slice(0, MAX_LEN))}
                                rows={4}
                                placeholder="Seu texto aqui 👋"
                                className="w-full resize-y rounded-[8px] border border-neutral-300 bg-white px-4 py-3 text-base text-black outline-none transition placeholder:text-neutral-400 focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                            />
                            <span
                                className="pointer-events-none absolute bottom-3 right-5 text-sm tabular-nums text-neutral-400"
                                aria-live="polite"
                            >
                                {len}/{MAX_LEN}
                            </span>
                        </div>

                        <p className="text-sm text-[#7E7D79] mt-[-15px]">
                            * Caso deseje, pode fazer upload de até {MAX_FILES} arquivos nos formatos PDF, JPG, JPEG e PNG, com limite de 10 MB por arquivo.
                        </p>

                        {attachments.length > 0 && (
                            <ul className="flex flex-col gap-2">
                                {attachments.map((file, index) => (
                                    <li
                                        key={`${file.name}-${file.size}-${file.lastModified}`}
                                        className="flex items-center justify-between gap-3 rounded-[4px] bg-[#F2F2F2] px-3 py-2.5 text-sm text-black"
                                    >
                                        <span className="min-w-0 truncate">
                                            <span style={{ color: '#0065B6' }}>{file.name}</span>
                                            {' '}({formatFileSize(file.size)})
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeAttachment(index)}
                                            className="shrink-0 rounded p-0.5 text-neutral-500 transition hover:text-black"
                                            aria-label={`Remover ${file.name}`}
                                        >
                                            <X size={16} className="cursor-pointer" />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept={FILE_INPUT_ACCEPT}
                            multiple
                            className="sr-only"
                            onChange={handleFileChange}
                        />

                        <div className="flex flex-col justify-end gap-3 sm:flex-row sm:items-center ">
                            <AppButton
                                type="button"
                                text="Anexar arquivos"
                                icon={Paperclip}
                                iconPosition="right"
                                iconSize={18}
                                onPress={handleAttachClick}
                                isDisabled={!canAttach}
                                className="rounded-[8px] px-6 py-6 font-medium text-[16px]"
                                style={
                                    canAttach
                                        ? { backgroundColor: colors.blueButton, color: colors.white }
                                        : { backgroundColor: '#c4c4c4', color: colors.gray }
                                }
                            />
                            <AppButton
                                type="submit"
                                text="Enviar feedback"
                                icon={ChevronRight}
                                iconPosition="right"
                                iconSize={18}
                                loading={loading}
                                isDisabled={!canSend}
                                className="rounded-[8px] px-10 py-6 font-medium text-[16px]"
                                style={
                                    canSend
                                        ? { color: colors.white }
                                        : { backgroundColor: '#c4c4c4', color: colors.gray }
                                }
                            />
                        </div>
                    </form>
                </div>
            }
        </>
    )
}
