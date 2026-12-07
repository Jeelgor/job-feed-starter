import { useState } from 'react'
import rawdata from './data/jobs.json'

const CITY_ALIASES = {
    bangalore: 'Bengaluru',
    gurgaon: 'Gurugram',
    delhi: 'New Delhi',
    'navi mumbai': 'Mumbai',
}

function normalizeCity(city) {
    const c = city.trim().toLowerCase()
    return CITY_ALIASES[c] ?? c.replace(/\b\w/g, (ch) => ch.toUpperCase())
}

function minYears(experience) {
    const e = experience.toLowerCase()
    if (e.includes('fresher') || e.includes('intern')) return 0
    const nums = e.match(/\d+/g)
    return nums ? Math.min(...nums.map(Number)) : null
}

function getFresherJobs(jobs) {
    const seen = new Set()
    const out = []

    for (const job of jobs) {
        const city = normalizeCity(job.city)
        const key = `${job.company.trim().toLowerCase()}|${job.title.trim().toLowerCase()}|${city}`
        if (seen.has(key)) continue
        seen.add(key)

        const y = minYears(job.experience)
        if (y !== null && y <= 1) {
            out.push({ ...job, city })
        }
    }

    return out.sort((a, b) => b.posted_on.localeCompare(a.posted_on))
}

function searchJobs(jobs, query) {
    const search = query.trim().toLowerCase()

    return jobs.filter((job) =>
        job.title.toLowerCase().includes(search) ||
        job.company.toLowerCase().includes(search)
    )
}

function filterJobs(jobs, filters) {
    return jobs.filter((job) => {
        const matchCity =
            !filters.city || job.city === filters.city

        const matchExperience =
            !filters.experience ||
            job.experience === filters.experience

        return matchCity && matchExperience
    })
}

const Dashboard = () => {
    const jobs = getFresherJobs(rawdata)

    const [search, setSearch] = useState('')
    const [filters, setFilters] = useState({
        city: '',
        experience: ''
    })

    const searchedJobs = searchJobs(jobs, search)

    const finalJobs = filterJobs(searchedJobs, filters)

    return (
        <main className="min-h-screen bg-slate-50 text-slate-900">
            <div className="mx-auto max-w-5xl px-4 py-6">
                <header className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight">Fresher Job Feed</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Showing {finalJobs.length} of {jobs.length} fresher-friendly openings
                    </p>
                </header>

                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                        <label htmlFor="job-search" className="sr-only">
                            Search jobs
                        </label>
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        >
                            <path
                                fillRule="evenodd"
                                d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                                clipRule="evenodd"
                            />
                        </svg>
                        <input
                            id="job-search"
                            type="search"
                            placeholder="Search role or company..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                        />
                    </div>

                    <div className="sm:w-52">
                        <label htmlFor="city-filter" className="sr-only">
                            Filter by city
                        </label>
                        <select
                            id="city-filter"
                            value={filters.city}
                            onChange={(e) => setFilters(prev => ({
                                ...prev,
                                city: e.target.value
                            }))}
                            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
                        >
                            <option value="">All Cities</option>
                            <option value="Bengaluru">Bengaluru</option>
                            <option value="Gurugram">Gurugram</option>
                            <option value="Hyderabad">Hyderabad</option>
                            <option value="Mumbai">Mumbai</option>
                            <option value="New Delhi">New Delhi</option>
                            <option value="Pune">Pune</option>
                            <option value="Remote">Remote</option>
                        </select>
                    </div>
                </div>

                {finalJobs.length > 0 ? (
                    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {finalJobs.map((feed) => (
                            <article
                                key={feed.id}
                                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2">
                                        <h2 className="text-base font-semibold text-slate-900">
                                            {feed.title}
                                        </h2>
                                        <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                                            {feed.experience}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm font-medium text-slate-700">
                                        {feed.company}
                                    </p>
                                    <p className="mt-2 text-xs text-slate-500">
                                        {feed.city} · Posted {feed.posted_on}
                                    </p>
                                </div>

                                <a
                                    href={feed.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-4 inline-flex items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
                                >
                                    View Job
                                </a>
                            </article>
                        ))}
                    </section>
                ) : (
                    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
                        <p className="text-base font-medium text-slate-900">
                            No matching fresher jobs found
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                            Try clearing your search or picking another city.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('')
                                setFilters({ city: '', experience: '' })
                            }}
                            className="mt-4 inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </div>
        </main>
    )
}

export default Dashboard
