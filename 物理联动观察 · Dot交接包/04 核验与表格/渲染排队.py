"""Run a foreground test/encode command under a same-user interprocess lock.
Example: python "任务单/18 渲染排队.py" -- node test.cjs
"""
import os, sys, time, subprocess, tempfile, pathlib, errno
def run():
    args=sys.argv[1:]
    if args[:1]==['--']: args=args[1:]
    if not args or args==['--help']:
        print(__doc__)
        return 0 if args else 2
    if os.environ.get('COURSE_RENDER_ACTIVE')=='1':
        print('当前任务已经持有渲染锁。请在外层只排队一次，内部按顺序运行并等待。',file=sys.stderr)
        return 2
    folder=pathlib.Path(os.environ.get('LOCALAPPDATA') or tempfile.gettempdir())/'CodexCourseRender'
    folder.mkdir(exist_ok=True,parents=True)
    lockfile=folder/'course-render-v1.lock'
    if os.name=='nt':
        import msvcrt
        def lock(f): msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
        def unlock(f): msvcrt.locking(f.fileno(),msvcrt.LK_UNLCK,1)
    else:
        import fcntl
        def lock(f): fcntl.flock(f.fileno(),fcntl.LOCK_EX|fcntl.LOCK_NB)
        def unlock(f): fcntl.flock(f.fileno(),fcntl.LOCK_UN)
    with lockfile.open('a+b',buffering=0) as f:
        if f.tell()==0: f.write(b'1')
        start=time.monotonic()
        notice=0
        while True:
            f.seek(0)
            try:
                lock(f)
                break
            except OSError as e:
                if e.errno not in (errno.EACCES,errno.EAGAIN,errno.EDEADLK): raise
                if time.monotonic()>=notice:
                    print('渲染队列等待中，已等待 %d 秒。'%(time.monotonic()-start),flush=True)
                    notice=time.monotonic()+60
                time.sleep(.5)
        try:
            print('已取得渲染锁，等待 %.2f 秒。'%(time.monotonic()-start),flush=True)
            env=dict(os.environ,COURSE_RENDER_ACTIVE='1')
            with subprocess.Popen(args,env=env,shell=False) as proc:
                try: return proc.wait()
                except KeyboardInterrupt:
                    print('已中断，等待当前命令退出后释放锁。',file=sys.stderr)
                    proc.wait()
                    return 130
        finally:
            f.seek(0)
            unlock(f)
            print('本次渲染锁已释放。',flush=True)
if __name__=='__main__':
    try: sys.exit(run())
    except KeyboardInterrupt: sys.exit(130)
