import { useEffect } from 'react'
import { useState } from 'react'
import { getBooks } from '../../actions/books.actions'

const buttonClass =
  'inline-flex min-h-[50px] items-center justify-center gap-[18px] rounded bg-green px-[23px] text-[13px] font-semibold text-white transition duration-150 hover:-translate-y-px hover:bg-[#203a2c]'

function Home() {
  const [books, setBooks] = useState<Array<{ title: string; author: string }>>([]);

  useEffect(() => {
  const fetchBooks = async () =>{
    try{
      const result = await getBooks({ page: 1, limit: 5 });
      setBooks(result.books);
    }
    catch(error){
      console.error('Error fetching books:', error);
    }
  }
  fetchBooks();
}, [])
  return (
    <div>
      <section className="mx-auto grid min-h-[544px] w-[min(1120px,calc(100%-64px))] grid-cols-[1fr_0.95fr] items-center gap-9 py-[40px_47px] max-[700px]:w-[min(100%-36px,540px)] max-[700px]:grid-cols-1 max-[700px]:gap-[35px] max-[700px]:py-[51px_43px] max-[900px]:grid-cols-[1fr_0.8fr] max-[900px]:gap-5">
        <div className="pl-3 pt-[11px] max-[700px]:pl-0">
          
          <h1 className="my-[22px] font-display text-[clamp(46px,5vw,66px)] font-medium leading-[1.08] tracking-[-2.2px] text-ink max-[700px]:text-[clamp(48px,12vw,62px)]">
            Find your next<br />favorite <em className="font-medium text-green">chapter.</em>
          </h1>
          <p className="mb-[25px] max-w-[412px] text-[14px] leading-[1.9] text-muted">
            Stories worth staying up for, ideas worth getting lost in.
            Find the books you&apos;ll want to tell your friends about.
          </p>
          <div className="flex items-center gap-[25px]">
            <a className={buttonClass} href="books">
              Explore the shelves <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <div className="relative flex h-[400px] items-right justify-end rounded-[3px_7px_7px_3px] px-[26px] font-display text-[13px] tracking-[1.8px]"> 
          <img 
            src="/books.png" 
            width={400}
            alt="A stack of books on a table with a cup of coffee." />
        </div>
      </section>

      <section className="border-t border-line bg-[#f5f3ec] py-[65px] max-[700px]:py-[48px_55px]" id="featured">
        <div className="mx-auto w-[min(1120px,calc(100%-64px))] max-[700px]:w-[min(100%-36px,540px)]">
          <div className="mb-[29px] flex items-end justify-between max-[700px]:flex-col max-[700px]:items-start max-[700px]:gap-[10px]">
            <div>
              <h2 className="mt-[10px] font-display text-[33px] font-medium leading-[1.3] tracking-[-0.8px] max-[700px]:text-[29px]">
                On our <em className="font-medium text-green">shelves</em> right now
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-[25px] max-[900px]:gap-[17px] max-[700px]:grid-cols-1 max-[700px]:gap-[25px]">
            {books.map((book, index) => (
              <div key={index} className={`relative flex h-[300px] flex-col items-center justify-center rounded-[3px_7px_7px_3px] px-[26px] font-display text-[13px] tracking-[1.8px] shadow-[0_13px_15px_rgba(62,49,37,0.12)] max-[700px]:h-[250px]`}>
                <span className="absolute inset-y-0 right-[17px] w-1 bg-white/35" />
                <span className="absolute top-[-10px] left-[-10px] text-[22px] text-[#fffaf0]" aria-hidden="true">✳</span>
                <span className="absolute bottom-[-10px] right-[-10px] text-[17px] text-orange" aria-hidden="true">✳</span>
                <h3 className="mb-[6px] text-center text-[17px] font-semibold leading-[1.2] tracking-[-0.4px]">{book.title}</h3>
                <p className="text-center text-[11px] leading-[1.5] tracking-[0.2px]">{book.author}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
     
  )
}

export default Home
