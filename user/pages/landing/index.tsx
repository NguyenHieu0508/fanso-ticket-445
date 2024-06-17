import style from './landing.module.scss'

function Home() {
    return (
        <div className='main-container'>
            <div className={style['homepage']}>
                <h1>This is the home</h1>
                <div className={style['hero']}>
                    <div>
                        <img src='https://picsum.photos/600/400' />
                    </div>
                    <div>
                        Hero here!
                    </div>
                </div>
                <div className={style['athlete']}>
                    <div>
                        <img src='https://picsum.photos/400/400' />
                    </div>
                    <div>
                        Athlete here!
                    </div>
                </div>
                <div className={style['booster']}>
                    <div>
                        <img src='https://picsum.photos/400/400' />
                    </div>
                    <div>
                        Booster here!
                    </div>
                </div>
            </div>
        </div>
    )
}
Home.layout = 'public'
Home.authenticate = false

export default Home;