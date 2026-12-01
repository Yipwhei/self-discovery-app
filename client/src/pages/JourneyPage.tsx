// client/src/pages/JourneyPage.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import EmotionThermometer from '../games/EmotionThermometer'
import ThoughtDetective from '../games/ThoughtDetective'
import AnimalIsland from '../games/AnimalIsland'
import ElevatorButtons from '../games/ElevatorButtons'

const GAMES = ['emotion', 'thought', 'animal', 'elevator']

export default function JourneyPage() {
    const [step, setStep] = useState(0)
    const [journeyId, setJourneyId] = useState<string | null>(null)
    const [results, setResults] = useState<Record<string, any>>({})
    const navigate = useNavigate()

    const handleGameComplete = async (gameType: string, data: any) => {
        const newResults = { ...results, [gameType]: data }
        setResults(newResults)

        try {
            let currentId = journeyId

            // 如果是第一步，先建立旅程
            if (!currentId) {
                const res = await api.post('/journeys')
                currentId = res.data.journeyId
                setJourneyId(currentId)
            }

            // 提交該關卡結果
            await api.post(`/journeys/${currentId}/result`, {
                gameType,
                data,
            })

            // 判斷是否為最後一關
            if (step === GAMES.length - 1) {
                await api.post(`/journeys/${currentId}/complete`)
                navigate(`/report/${currentId}`)
            } else {
                setStep(step + 1)
            }
        } catch (err) {
            alert('儲存失敗，請看 console')
            console.error(err)
        }
    }

    const renderGame = () => {
        switch (GAMES[step]) {
            case 'emotion': return <EmotionThermometer onComplete={(d) => handleGameComplete('emotionThermometer', d)} />
            case 'thought': return <ThoughtDetective onComplete={(d) => handleGameComplete('thoughtDetective', d)} />
            case 'animal': return <AnimalIsland onComplete={(d) => handleGameComplete('animalIsland', d)} />
            case 'elevator': return <ElevatorButtons onComplete={(d) => handleGameComplete('elevatorButtons', d)} />
            default: return null
        }
    }

    return (
        <div style={{ maxWidth: 600, margin: '50px auto', padding: 20 }}>
            <div>進度：{step + 1} / 4</div>
            <hr />
            {renderGame()}
        </div>
    )
}