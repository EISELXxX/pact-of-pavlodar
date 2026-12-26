# Разработка PACT OF PAVLODAR

Рабочий мод лежит в [campaign-user/mod/pact_nations](campaign-user/mod/pact_nations). Команды ниже запускаются из корня проекта.

| Задача | Команда или файл |
| --- | --- |
| Проверить ссылки, тексты, иконки и деревья | `python Development/tools/pact_check.py` |
| Проверить карту | `python Development/tools/pact_map_check.py` |
| Собрать архив | `python Development/tools/pact_release.py 0.16.0 Dangerous-Neighbours` |
| Менять соседей, Адама, цели и генералов | [tools/campaign](tools/campaign/README.md) |
| Пользоваться редактором матча | [PACT-Match-Director-Guide.md](PACT-Match-Director-Guide.md) |
| Поставить мод друзьям | [УСТАНОВКА.txt](УСТАНОВКА.txt) |

Файлы соседей, Адама и целей собирают генераторы. Правь генератор: ручная правка в моде пропадёт при следующем запуске.

Скрипты `build-studio-*`, `build-nations` и `build-map-test` делали ранние версии. Для текущего мода их не запускай: они могут вернуть старое содержимое.
