from datetime import date

from game_data import GameData


def is_before_june(day):
    return day["date"] < date(2009, 6, 1)


def has_max_rank(day):
    return any(activity.get("rank") == 10 for activity in list_activities(day))


def list_activities(day):
    times = [time for time in day if time != "date"]

    return [activity for time in times for activity in day[time]]


data = GameData("src/data")
data["schedule"].keep(lambda day: is_before_june(day) or has_max_rank(day))
data.write("test-data")
