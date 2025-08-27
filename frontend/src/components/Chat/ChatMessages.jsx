import Markdown from 'react-markdown';
import useAutoScroll from '../../hooks/useAutoScroll';
import Spinner from './Spinner';
import userIcon from '../../assets/images/user.svg';
import errorIcon from '../../assets/images/error.svg';

function ChatMessages({ messages, isLoading }) {
  const scrollContentRef = useAutoScroll(isLoading);
  
  return (
    <div ref={scrollContentRef} className='grow space-y-4'>
      {messages.map(({ role, content, image, loading, error }, idx) => (
        <div
          key={idx}
          className={`flex items-start gap-4 py-4 px-3 rounded-xl ${role === 'user' ? 'bg-primary-blue/10' : ''}`}
        >
          {role === 'user' && (
            <img
              className='h-[26px] w-[26px] shrink-0'
              src={userIcon}
              alt='user'
            />
          )}
          <div>
            <div className='markdown-container'>
              {loading && !content ? (
                <Spinner />
              ) : role === 'assistant' ? (
                <>
                  {content && <Markdown>{content}</Markdown>}
                  {image && image.startsWith('data:image/') && (
                    <div className="flex justify-center mt-4">
                      <img
                        src={image}
                        alt="Assistant's Image"
                        className="max-w-full max-h-96"
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className='whitespace-pre-line'>{content}</div>
              )}
            </div>

            {/* Error display if needed */}
            {/* {error && (
              <div className={`flex items-center gap-1 text-sm text-error-red ${content && 'mt-2'}`}>
                <img className='h-5 w-5' src={errorIcon} alt='error' />
                <span>Error generating the response</span>
              </div>
            )} */}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ChatMessages;