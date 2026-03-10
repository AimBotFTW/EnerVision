import Hero from "../components/Hero.jsx"
import Sustainability from "../components/Sustainability.jsx"

export default function LandingPage() {
    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 pb-12 pt-16">
            <Hero />
            <Sustainability />
        </div>
    )
}
