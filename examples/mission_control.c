#include <errno.h>
#include <process.h>
#include <pthread.h>
#include <sched.h>
#include <signal.h>
#include <stdio.h>
#include <time.h>
#include <sys/neutrino.h>

#define WATCHDOG_PULSE _PULSE_CODE_MINAVAIL

static volatile sig_atomic_t running = 1;

static void stop(int signal_number) {
    (void)signal_number;
    running = 0;
}

int main(void) {
    signal(SIGTERM, stop);
    signal(SIGINT, stop);

    int channel_id = ChannelCreate(0);
    if (channel_id == -1) return errno;

    struct sched_param scheduler = {0};
    scheduler.sched_priority = 20;
    if (SchedCtl(SCHED_FIFO, getpid(), &scheduler) == -1) {
        ChannelDestroy(channel_id);
        return errno;
    }

    while (running) {
        struct sigevent heartbeat;
        SIGEV_PULSE_INIT(&heartbeat, channel_id, WATCHDOG_PULSE);

        struct _pulse pulse;
        if (MsgReceivePulse(channel_id, &pulse, sizeof(pulse), NULL) < 0) {
            if (errno == EINTR) continue;
            break;
        }
        ClockCycles();
    }

    ChannelDestroy(channel_id);
    ConnectDetach(channel_id);
    return 0;
}
