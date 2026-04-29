'use client'

import { colors } from '@/app/colors'
import { Check, Eye, EyeOff, Plus } from "lucide-react"
import { Card as HeroCard, Spinner } from '@heroui/react'
import Button from "@/app/components/ui/appButton"
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from "react"
import QuestList, { type QuestListItem } from "@/app/components/ui/questList"
import { nextClient } from "@/app/service/nextClient"
import type { Questionario as QuestionarioApi } from "@/types/models/questionario"
import { PaginatedResponse } from "@/app/service/paginetedResponse"
import { mapQuestionarioToQuestListItem } from '@/app/service/questionarioListMap'
import { useCookies } from 'react-cookie'
import { getUserClaimsFromToken } from '@/app/service/decodeJwtPayload'
import { IconeUser } from '@/icons/icons'

const HOME_LIST_SIZE = 5

export default function Home() {

    const router = useRouter()
    const [cookies, setCookie] = useCookies(['token'])
    const [quests, setQuests] = useState<QuestListItem[]>([])
    const [loading, setLoading] = useState(true)
    const [fetchError, setFetchError] = useState<string | null>(null)
    const [ativoFiltro, setAtivoFiltro] = useState(true)
    const [showPasswordModal, setShowPasswordModal] = useState(false)
    const [showNameModal, setShowNameModal] = useState(false)
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [profileName, setProfileName] = useState('')
    const [savingPassword, setSavingPassword] = useState(false)
    const [savingName, setSavingName] = useState(false)
    const [passwordOnlySetup, setPasswordOnlySetup] = useState(false)

    const load = useCallback(() => {
        let cancelled = false
        setLoading(true)
        setFetchError(null)
        nextClient<PaginatedResponse<QuestionarioApi>>(
            `/api/questionario/paginado?ativo=${ativoFiltro}&page=1&pageSize=${HOME_LIST_SIZE}`,
        )
            .then((data) => { if (!cancelled) setQuests(data.data.itens.map(mapQuestionarioToQuestListItem)) })
            .catch((e) => {
                if (!cancelled) {
                    setFetchError(e instanceof Error ? e.message : 'Não foi possível carregar os questionários')
                    setQuests([])
                }
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [ativoFiltro])

    useEffect(() => load(), [load])

    useEffect(() => {
        const token = cookies.token
        if (!token) {
            router.push('/login')
            return
        }
        const claims = getUserClaimsFromToken(token)
        const shouldOpenPasswordOnly = claims.needsInsertPassword
        const shouldOpenSetup = shouldOpenPasswordOnly || !claims.name
        setPasswordOnlySetup(shouldOpenPasswordOnly)
        setShowPasswordModal(shouldOpenSetup)
        setShowNameModal(false)
    }, [cookies.token, router])

    async function handleDelete(q: QuestListItem) {
        await nextClient<{ ok: boolean }>(`/api/questionario/${q.id}`, { method: 'DELETE' })
        load()
    }

    const vazioAbaAtivos = !loading && quests.length === 0 && ativoFiltro
    const estadoVazioHome = !loading && quests.length === 0 && ativoFiltro
    const mostrarTopoHome = !loading && (!ativoFiltro || quests.length > 0)
    const hasMinLength = password.length >= 6
    const hasUppercase = /[A-Z]/.test(password)
    const hasSpecial = /[^A-Za-z0-9]/.test(password)
    const passwordValid = hasMinLength && hasUppercase && hasSpecial

    async function continueToNameModal() {
        if (!passwordValid) return
        setSavingPassword(true)
        try {
            const resp = await nextClient<any>('/api/usuario/completar-cadastro/senha', {
                method: 'PATCH',
                body: JSON.stringify({ senha: password }),
            })
            const newAccessToken = resp?.data?.accessToken
            if (newAccessToken) {
                setCookie('token', newAccessToken, {
                    path: '/',
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: 'lax',
                })
            }
            setShowPasswordModal(false)
            if (!passwordOnlySetup) {
                setShowNameModal(true)
            }
        } catch (e) {
            setFetchError(e instanceof Error ? e.message : 'Não foi possível salvar a senha.')
        } finally {
            setSavingPassword(false)
        }
    }

    async function finishProfileSetup() {
        if (!profileName.trim()) return
        setSavingName(true)
        try {
            const resp = await nextClient<any>('/api/usuario/completar-cadastro/nome', {
                method: 'PATCH',
                body: JSON.stringify({ nome: profileName.trim() }),
            })

            const newAccessToken = resp?.data?.accessToken
            if (newAccessToken) {
                setCookie('token', newAccessToken, {
                    path: '/',
                    maxAge: 60 * 60 * 24 * 7,
                    sameSite: 'lax',
                })
            }

            setShowNameModal(false)
        } catch (e) {
            setFetchError(e instanceof Error ? e.message : 'Não foi possível salvar o nome.')
        } finally {
            setSavingName(false)
        }
    }

    return (
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden" style={{ backgroundColor: colors.white }}>
            <div
                className={`flex min-h-0 flex-1 w-full justify-center overflow-y-auto overflow-x-hidden ${estadoVazioHome ? 'items-center py-8' : 'items-start pt-4'
                    }`}
            >
                <HeroCard className="rounded-[8px] p-7 font-bold w-full max-w-5xl shadow-none">

                    {fetchError && (
                        <p className="text-center text-sm font-medium mb-4" style={{ color: '#b91c1c' }}>{fetchError}</p>
                    )}

                    {loading ? (
                        <div
                            className="flex w-full flex-col items-center justify-center gap-3 py-12"
                            role="status"
                            aria-live="polite"
                            aria-label="Carregando questionários"
                        >
                            <Spinner size="lg" color="accent" />
                            <span className="text-sm font-medium" style={{ color: colors.grayText }}>
                                Carregando…
                            </span>
                        </div>
                    ) : (
                        <>
                            {mostrarTopoHome ? (
                                <div className="flex flex-col items-center mb-6">
                                    <img className="w-[64px] h-[64px] mb-4" src="/betaProfileMan2.png" />

                                    <h3 className='text-black font-bold text-3xl text-center'>Acompanhe<br />seus questionários</h3>
                                    <p className='text-[#888888] text-sm font-medium mt-1'>Ou crie um novo questionário abaixo</p>
                                    <Button
                                        text="Novo questionário"
                                        className="mt-4"
                                        onPress={() => router.push('/questionnaire/new')}
                                        style={{ backgroundColor: colors.blueButton }}
                                        icon={Plus}
                                    />
                                </div>
                            ) : null}

                            <div className={estadoVazioHome ? '' : 'pb-[72px]'}>
                                <QuestList
                                    quests={quests}
                                    ativoTab={ativoFiltro}
                                    onAtivoTabChange={setAtivoFiltro}
                                    hideTabBar={vazioAbaAtivos}
                                    onApagarRelatorio={handleDelete}
                                    onFinalizar={() => {
                                        load()
                                    }}
                                />
                            </div>
                        </>
                    )}

                </HeroCard>
            </div>

            {showPasswordModal && (
                <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#000000]/30 p-4">
                    <div className="w-full max-w-[400px] rounded-2xl bg-white p-4 shadow-xl">
                        <div className="mb-2 flex h-[56px] w-[56px] items-center justify-center rounded-full">
                            <img src="/betaProfileMan2.png" alt="Perfil" width={56} height={56} />
                        </div>
                        <h2 className="text-[32px] font-bold leading-none text-black">Crie uma senha</h2>
                        <p className="mt-1 text-[20px]" style={{ color: colors.gray }}>
                            Sua nova senha deverá ter:
                        </p>
                        <ul className="mt-2 space-y-1 text-[20px] leading-tight" style={{ color: colors.gray }}>
                            {[
                                { ok: hasMinLength, label: 'Pelo menos 6 letras' },
                                { ok: hasUppercase, label: 'Pelo menos 1 Maiúscula' },
                                { ok: hasSpecial, label: 'Pelo menos 1 Carácter especial' },
                            ].map((rule) => (
                                <li key={rule.label} className="flex items-center gap-2">
                                    <span
                                        className={`inline-flex size-5 shrink-0 items-center justify-center rounded-[4px] border-2 transition-colors ${rule.ok ? 'border-[#047857]' : 'border-grayBackground'}`}
                                        style={{ backgroundColor: rule.ok ? '#047857' : colors.white }}
                                        aria-hidden
                                    >
                                        {rule.ok ? <Check className="size-3.5 text-white" strokeWidth={3} /> : null}
                                    </span>
                                    <span>{rule.label}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-3">
                            <label className="mb-1 block text-[14px] font-semibold text-black">Nova Senha</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Sua Senha"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-xl border-2 px-4 py-2.5 pr-12 text-[16px] outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                                    style={{ borderColor: '#9ec5e8', color: colors.black }}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 transition-colors hover:text-neutral-700"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Esconder senha' : 'Mostrar senha'}
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                        </div>
                        <Button
                            text="Continuar"
                            className={`mt-4 w-full ${!passwordValid ? 'cursor-not-allowed' : ''}`}
                            onPress={continueToNameModal}
                            isDisabled={!passwordValid}
                            loading={savingPassword}
                            style={{ backgroundColor: passwordValid ? colors.black : colors.grayBackground }}
                        />
                        <p className="mt-4 text-center text-[16px]" style={{ color: colors.gray }}>
                            Dificuldades? Chame{' '}
                            <a
                                href="https://mail.google.com/mail/?view=cm&to=ola@wearesentia.com.br"
                                onClick={(event) => {
                                    event.preventDefault()
                                    window.open(
                                        'https://mail.google.com/mail/?view=cm&to=ola@wearesentia.com.br',
                                        '_blank',
                                        'width=600,height=600',
                                    )
                                }}
                                className="font-semibold"
                                style={{ color: '#2196F3' }}
                            >
                                ola@wearesentia.com.br
                            </a>
                        </p>
                    </div>
                </div>
            )}

            {showNameModal && (
                <div className="fixed inset-0 z-61 flex items-center justify-center bg-[#000000]/30 p-4">
                    <div className="w-full max-w-[400px] rounded-2xl bg-white p-4 shadow-xl">
                        <div className="mb-2 flex h-[64px] w-[64px] items-center justify-center rounded-full bg-neutral-100">
                            <IconeUser className="size-[40px]" />
                        </div>
                        <h2 className="text-[32px] font-bold leading-none text-black">Complete seu perfil</h2>
                        <p className="mt-1 text-[20px]" style={{ color: colors.gray }}>
                            Por gentileza forneça seu nome.
                        </p>
                        <div className="mt-4">
                            <label className="mb-1 block text-[14px] font-semibold text-black">Nome</label>
                            <input
                                type="text"
                                placeholder="Seu Nome"
                                value={profileName}
                                onChange={(e) => setProfileName(e.target.value)}
                                className="w-full rounded-xl border-2 px-4 py-2.5 text-[20px] outline-none focus-visible:border-black focus-visible:ring-2 focus-visible:ring-black/10"
                                style={{ borderColor: '#9ec5e8', color: colors.black }}
                            />
                        </div>
                        <Button
                            text="Salvar"
                            className={`mt-4 w-full ${!profileName.trim() ? 'cursor-not-allowed' : ''}`}
                            onPress={finishProfileSetup}
                            isDisabled={!profileName.trim()}
                            loading={savingName}
                            style={{ backgroundColor: profileName.trim() ? colors.black : colors.grayBackground }}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
