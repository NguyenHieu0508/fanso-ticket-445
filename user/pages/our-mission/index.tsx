import Link from "next/link";
import Head from "next/head";

import style from "./our-mission.module.scss";

function OurMission() {
  return (
    <div className={style["container"]}>
      <Head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&display=swap"
          rel="stylesheet"
        />
      </Head>
      <div className={style["hero"]}>
        <div className={style["hero-inner"]}>
          <div className={style["term"]}>
            boost<span className={style["bullet"]}>&bull;</span>er
          </div>
          <div className={style["noun"]}>noun</div>
          <ol className={style["definition"]}>
            <li>
              a person or thing that booster, especially an energetic and
              enthusiastic supporter
            </li>
            <li>
              a revolutionary social platform connecting donors directly to
              student-athletes
            </li>
          </ol>
        </div>
        <img
          className={style["mission-title"]}
          src="/mission/mission.png"
          alt="Our Mission"
        />
      </div>
      <div className={style["main-body"]}>
        <h3>
          We believe direct-donor payments
          <br />
          are the future of NIL
        </h3>
        <p>
          As a true players-first platform, our mission is to empower athletes
          through direct fan support, ensuring inclusivity across every sport,
          school, and gender
        </p>
        <h3>
          No barrier to entry.
          <br />
          No minimum deliverables.
        </h3>
        <p>
          We're revolutionizing fan-athlete engagement and connectivity and
          supporting overlooked athletes and sports while providing
          unprecedented transparency for donors. Our innovative approach
          trnsforms the NIL landscpe, making fan support more impactful and
          accessible for athletes at all levels.
        </p>
      </div>
      <div className={style["big-logo"]}>
        <Link href="/">
        <img
          src="/mission/big-logo.png"
          alt="Booster"
          className={style["big-logo-img"]}
        />
        </Link>
      </div>
    </div>
  );
}

OurMission.layout = "landing";
OurMission.authenticate = false;
export default OurMission;
