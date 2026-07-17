import React from "react";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import "./StatCard.css";

function StatCard({

    title,
    value,
    icon,
    color,
    subtitle

}) {

    return (

        <motion.div

            className="stat-card"

            whileHover={{
                y: -10,
                scale: 1.03
            }}

            transition={{
                type: "spring",
                stiffness: 250
            }}

        >

            <div className="stat-top">

                <div

                    className="stat-icon"

                    style={{

                        background: color

                    }}

                >

                    {icon}

                </div>

            </div>

            <h4>{title}</h4>

            <h2>

                <CountUp

                    end={value}

                    duration={2}

                />

            </h2>

            <p>{subtitle}</p>

        </motion.div>

    );

}

export default StatCard;