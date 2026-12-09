
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    BarChart3,
    TrendingUp,
    Users,
    Activity,
    RefreshCw,
    ArrowLeft
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import DashboardLayout from "../components/DashboardLayout";
import API from "../services/api";

function Analytics() {
    const [period, setPeriod] = useState("today");
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);

            const response = await API.get(
                `/analytics?period=${period}`
            );

            setAnalytics(response.data.analytics || response.data);
        } catch (error) {
            console.error("Analytics Error:", error);
            setAnalytics(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, [period]);

    const stats = [
        {
            title: "Total Records",
            value: analytics?.totalRecords ?? 0,
            icon: BarChart3
        },
        {
            title: "Average Crowd",
            value: analytics?.averageCrowd ?? 0,
            icon: Users
        },
        {
            title: "Maximum Crowd",
            value: analytics?.maximumCrowd ?? 0,
            icon: TrendingUp
        },
        {
            title: "Minimum Crowd",
            value: analytics?.minimumCrowd ?? 0,
            icon: Activity
        }
    ];

    const chartData = [
        { name: "Minimum", crowd: analytics?.minimumCrowd ?? 0 },
        { name: "Average", crowd: analytics?.averageCrowd ?? 0 },
        { name: "Maximum", crowd: analytics?.maximumCrowd ?? 0 }
    ];

    return (
        <DashboardLayout>
            <div className="analytics-page">

              <div className="analytics-header">
    <div>
        <h1>Crowd Analytics</h1>
        <p>Analyze crowd activity and monitoring records.</p>
    </div>

    <div className="analytics-header-actions">
       

        <button onClick={fetchAnalytics}>
            <RefreshCw size={17} />
            Refresh
        </button>
    </div>
</div>

                <div className="analytics-toolbar">
                    <div>
                        {["today", "week", "month"].map(item => (
                            <button
                                key={item}
                                className={period === item ? "active" : ""}
                                onClick={() => setPeriod(item)}
                            >
                                {item.charAt(0).toUpperCase() + item.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <p>Loading analytics...</p>
                ) : (
                    <>
                        <div className="analytics-stats">
                            {stats.map((stat, index) => {
                                const Icon = stat.icon;

                                return (
                                    <div className="analytics-card" key={index}>
                                        <div className="analytics-icon">
                                            <Icon size={23} />
                                        </div>

                                        <div>
                                            <p>{stat.title}</p>
                                            <h2>{stat.value}</h2>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="analytics-chart-card">
                            <div>
                                <h2>Crowd Overview</h2>
                                <p>Minimum, average and maximum recorded crowd</p>
                            </div>

                            <div className="analytics-chart">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Bar
                                            dataKey="crowd"
                                            fill="#7650d8"
                                            radius={[8, 8, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}

export default Analytics;
