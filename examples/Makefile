QNX_TARGET ?= qnx800
QNX_HOST ?= gcc_ntoaarch64le

CC=$(QNX_HOST)/usr/bin/qcc
CFLAGS=-V$(QNX_HOST) -O2 -Wall -Wextra
TARGET=mission_control

all: $(TARGET)

$(TARGET): mission_control.c
	$(CC) $(CFLAGS) -o $@ mission_control.c

clean:
	rm -f $(TARGET)
