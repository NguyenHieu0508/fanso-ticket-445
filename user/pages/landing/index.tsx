import Link from 'next/link';
import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import Router from 'next/router';
import { useEffect } from 'react';
import style from './landing.module.scss';

function Home() {
  const handleLoggedInRedirect = async () => {
    const token = authService.getToken();
    if (!token) return;
    try {
      const user = await userService.me({
        Authorization: token || ''
      });
      Router.push('/home');
    } catch (e) {
      authService.removeToken();
    }
  };

  useEffect(() => {
    handleLoggedInRedirect();
  }, []);
  return (
    <div className="main-container">
      <div className={style.homepage}>
        <div className={style.hero}>
          <div>
            <img alt="home-logo" className={style['img-hero']} src="/home/home-logo.png" />
          </div>
          <div className={style['hero-right']}>
            <div className={style['hero-text']}>
              The first social platform
              <br />
              that connects donors directly
              <br />
              to student-athletes
              <div><Link className={style.mission} href="/our-mission" target="_blank">Our Mission</Link></div>
            </div>
            <div className={style['hero-btns']}>
              <div>
                <Link href="/auth/athlete-register">
                  <button className={style.button}>Athletes</button>
                </Link>
              </div>
              <div>
                <Link href="/auth/booster-register">
                  <button className={style.button}>Boosters</button>
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className={style.athlete}>
          <div className={style['img-athlete-wrap']}>
            <img
              alt="home-athlete"
              className={style['img-athlete']}
              src="/home/home-athlete.png"
            />
          </div>
          <div className={style['athlete-text']}>
            <h4>Be the CEO of your own brand</h4>
            <ul>
              <li>Earn money directly from donors and fans</li>
              <li>Share on-the-field journeys and off-the-field stories</li>
              <li>Build your audience &rarr; Improve visibility</li>
              <li>Engage fans through exclusive content</li>
              <li>Connect with other athletes</li>
              <li>No barrier to join; no minimum deliverables required</li>
            </ul>
            <div className={style['athlete-button-wrap']}>
              <Link href="/auth/athlete-register">
                <button className={style.button}>Join as an Athlete</button>
              </Link>
            </div>
          </div>
        </div>
        <div className={style.booster}>
          <div>
            <img alt="home-fans" className={style['img-booster']} src="/home/home-fans.png" />
          </div>
          <div className={style['booster-text']}>
            <h4>Engage your favorite student-athletes</h4>
            <ul>
              <li>Support your school by supporting your favorite players</li>
              <li>Donate directly to student-athletes</li>
              <li>Access exclusive content</li>
              <li>Be part of the journey on the field</li>
              <li>Get to know the athletes off the field</li>
              <li>Transparency &rarr; know where your $ is going</li>
            </ul>
            <div className={style['booster-btns']}>
              <Link href="/auth/booster-register">
                <button className={style.button}>Join as a Booster</button>
              </Link>
            </div>
          </div>
        </div>
        <div className={style['featured-container']}>
          <Link className={style.featured} href="/athlete?isFeatured=true">Featured Athletes</Link>
        </div>
        <div className={style['home-social']}>
          <div>
            <a href="https://www.instagram.com/booster.platform" target="_blank" rel="noreferrer">
              <img src="/home/home-ig.png" width="50" height="50" />
            </a>
          </div>
          <div>
            <a href="https://x.com/boosterplatform" target="_blank" rel="noreferrer">
              <img src="/home/home-x.png" width="50" height="50" />
            </a>
          </div>
          <div>
            <a href="https://www.tiktok.com/@boosterplatform" target="_blank" rel="noreferrer">
              <img src="/home/home-tiktok.png" width="50" height="50" />
            </a>
          </div>
        </div>
      </div>

    </div>
  );
}
Home.layout = 'landing';
Home.authenticate = false;

export default Home;
